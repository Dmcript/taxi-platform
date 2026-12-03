import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../src/common/interceptors/request-id.interceptor';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';

/**
 * Boots the app the same way main.ts does (middleware + pipes + filters + interceptor)
 * so the full HTTP chain is exercised, not just the controller layer.
 */
describe('HealthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(requestIdMiddleware);
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new RequestIdInterceptor());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /healthz returns ok', async () => {
    const res = await request(app.getHttpServer()).get('/healthz').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /readyz returns ok with checks', async () => {
    const res = await request(app.getHttpServer()).get('/readyz').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.checks).toEqual({ postgres: 'ok', redis: 'ok' });
  });

  it('responses carry x-request-id header', async () => {
    const res = await request(app.getHttpServer()).get('/healthz').expect(200);
    expect(res.headers['x-request-id']).toBeDefined();
  });

  it('passes a client-supplied x-request-id through', async () => {
    const res = await request(app.getHttpServer())
      .get('/healthz')
      .set('x-request-id', 'fixed-id-123')
      .expect(200);
    expect(res.headers['x-request-id']).toBe('fixed-id-123');
  });

  it('invalid route returns unified error shape', async () => {
    const res = await request(app.getHttpServer()).get('/definitely-missing').expect(404);
    expect(res.body).toMatchObject({ code: 'NOT_FOUND', message: expect.any(String) });
  });
});
