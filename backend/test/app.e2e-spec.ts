import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// AppModule transitively loads mfa.service.ts (otplib) and
// sanitize-article-html.ts (sanitize-html), both of which pull in ESM-only
// dependencies (@scure/base, htmlparser2) that Jest's default CJS transform
// can't parse. Neither is exercised by this health-check spec, so a factory
// mock avoids loading those chains at all.
jest.mock('../src/common/services/mfa.service', () => ({
  MfaService: jest.fn(),
}));
jest.mock('../src/common/utils/sanitize-article-html', () => ({
  sanitizeArticleHtml: (html: string) => html,
}));

interface HealthResponseBody {
  data: { status: string };
}

describe('Health (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  it('/api/v1/health (GET) reports database and redis as up', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect((res) => {
        const body = res.body as HealthResponseBody;
        if (body.data.status !== 'ok') {
          throw new Error(
            `Expected health status "ok", got ${JSON.stringify(body)}`,
          );
        }
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
