import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

// Deterministic fake so this suite can exercise the real MFA
// challenge/session flow over real HTTP without depending on otplib's
// (ESM-only) TOTP computation — avoids a Jest CJS-transform parse error too.
const FAKE_MFA_CODE = '123456';
jest.mock('../src/common/services/mfa.service', () => ({
  MfaService: jest.fn().mockImplementation(() => ({
    generateSecret: () => 'FAKESECRETFAKESECRETFAKE',
    generateQrCodeDataUrl: () => Promise.resolve('data:image/png;base64,fake'),
    verifyToken: (_secret: string, code: string) =>
      Promise.resolve(code === FAKE_MFA_CODE),
  })),
}));
jest.mock('../src/common/utils/sanitize-article-html', () => ({
  sanitizeArticleHtml: (html: string) => html,
}));

const REPORTER_EMAIL = 'news.reporter@newsapp.local';
const REPORTER_PASSWORD = 'ReporterPass1!';
const ADMIN_EMAIL = 'admin@newsapp.local';
const ADMIN_PASSWORD = 'ResetPass789!';

interface LoginResponseBody {
  success: boolean;
  data: {
    status: 'authenticated' | 'mfa_required' | 'mfa_setup_required';
    challengeToken?: string;
    user?: { email: string; role: string };
  };
}

function extractCookie(setCookieHeader: string[] | undefined, name: string) {
  const match = setCookieHeader?.find((c) => c.startsWith(`${name}=`));
  if (!match) return undefined;
  return match.split(';')[0];
}

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects an invalid password with a generic error', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: REPORTER_EMAIL, password: 'definitely-wrong' });

    expect(res.status).toBe(401);
    expect((res.body as { success: boolean }).success).toBe(false);
  });

  it('rejects a malformed payload before it reaches the service (ValidationPipe)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'not-an-email', password: '' });

    expect(res.status).toBe(400);
  });

  it('logs a reporter straight into a session (no MFA) and sets cookies', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: REPORTER_EMAIL, password: REPORTER_PASSWORD });

    expect(res.status).toBe(200);
    const body = res.body as LoginResponseBody;
    expect(body.data.status).toBe('authenticated');
    expect(body.data.user?.email).toBe(REPORTER_EMAIL);

    const accessCookie = extractCookie(
      res.headers['set-cookie'] as unknown as string[],
      'access_token',
    );
    expect(accessCookie).toBeDefined();

    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', accessCookie as string);
    expect(meRes.status).toBe(200);
    expect((meRes.body as { data: { email: string } }).data.email).toBe(
      REPORTER_EMAIL,
    );
  });

  it('challenges a Super Admin for MFA and completes the session with a valid code', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    expect(loginRes.status).toBe(200);
    const loginBody = loginRes.body as LoginResponseBody;
    expect(loginBody.data.status).toBe('mfa_required');
    const challengeToken = loginBody.data.challengeToken as string;
    expect(challengeToken).toBeTruthy();

    const wrongCodeRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login/mfa')
      .send({ challengeToken, code: '000000' });
    expect(wrongCodeRes.status).toBe(401);

    const mfaRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login/mfa')
      .send({ challengeToken, code: FAKE_MFA_CODE });

    expect(mfaRes.status).toBe(200);
    const mfaBody = mfaRes.body as LoginResponseBody;
    expect(mfaBody.data.status).toBe('authenticated');
    expect(mfaBody.data.user?.role).toBe('SUPER_ADMIN');
  });

  it('rejects unauthenticated access to a protected route', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });
});
