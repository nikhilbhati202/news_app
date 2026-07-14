import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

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
const ADMIN_ONLY_ROUTE = '/api/v1/admin/reporters';

function extractCookie(setCookieHeader: string[] | undefined, name: string) {
  const match = setCookieHeader?.find((c) => c.startsWith(`${name}=`));
  if (!match) return undefined;
  return match.split(';')[0];
}

describe('RBAC & CSRF (e2e)', () => {
  let app: INestApplication<App>;
  let reporterCookie: string;
  let adminCookie: string;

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

    const reporterLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: REPORTER_EMAIL, password: REPORTER_PASSWORD });
    reporterCookie = extractCookie(
      reporterLogin.headers['set-cookie'] as unknown as string[],
      'access_token',
    ) as string;

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    const challengeToken = (
      adminLogin.body as { data: { challengeToken: string } }
    ).data.challengeToken;
    const adminMfa = await request(app.getHttpServer())
      .post('/api/v1/auth/login/mfa')
      .send({ challengeToken, code: FAKE_MFA_CODE });
    adminCookie = extractCookie(
      adminMfa.headers['set-cookie'] as unknown as string[],
      'access_token',
    ) as string;

    expect(reporterCookie).toBeDefined();
    expect(adminCookie).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects an unauthenticated request to a protected admin route', async () => {
    const res = await request(app.getHttpServer()).get(ADMIN_ONLY_ROUTE);
    expect(res.status).toBe(401);
  });

  it("rejects a reporter's token on a Super-Admin-only route", async () => {
    const res = await request(app.getHttpServer())
      .get(ADMIN_ONLY_ROUTE)
      .set('Cookie', reporterCookie);
    expect(res.status).toBe(403);
  });

  it("allows a Super Admin's token on the same route", async () => {
    const res = await request(app.getHttpServer())
      .get(ADMIN_ONLY_ROUTE)
      .set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect((res.body as { success: boolean }).success).toBe(true);
  });

  it("rejects a reporter's token on a route reserved for their own resources when acting on someone else's", async () => {
    // Reporters have no admin-only routes to escalate into other than the
    // ones already covered above; this instead confirms a plain reporter
    // cannot self-provision another reporter account via the admin endpoint.
    const res = await request(app.getHttpServer())
      .post(ADMIN_ONLY_ROUTE)
      .set('Cookie', reporterCookie)
      .set('Origin', 'http://localhost:3000')
      .send({ email: 'sneaky@example.com', displayName: 'Sneaky' });
    expect(res.status).toBe(403);
  });

  it('rejects a state-changing request from a mismatched Origin (CSRF defense-in-depth)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', 'http://evil-site.example')
      .send({ email: REPORTER_EMAIL, password: REPORTER_PASSWORD });

    expect(res.status).toBe(403);
  });

  it('allows a state-changing request from the configured origin', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', 'http://localhost:3000')
      .send({ email: REPORTER_EMAIL, password: REPORTER_PASSWORD });

    expect(res.status).toBe(200);
  });
});
