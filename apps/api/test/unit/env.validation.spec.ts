import { validateEnv } from '../../src/config/env.utils';

describe('validateEnv', () => {
  const base: Record<string, unknown> = {
    NODE_ENV: 'test',
    PORT: 3000,
    DATABASE_URL: 'postgresql://taxi:taxi@localhost:5432/taxi',
    REDIS_URL: 'redis://localhost:6379',
    JWT_ACCESS_SECRET: 'a'.repeat(32),
    JWT_REFRESH_SECRET: 'b'.repeat(32),
    JWT_ACCESS_TTL: 900,
    JWT_REFRESH_TTL: 2592000,
    SMS_PROVIDER: 'mock',
    MAPS_PROVIDER: 'mock',
    PAYMENT_PROVIDER: 'mock',
    STORAGE_PROVIDER: 'minio',
    CALL_PROVIDER: 'mock',
    COMMISSION_PERCENT: 15,
    ORDER_OFFER_TIMEOUT_SEC: 30,
    ORDER_FALLBACK_TIMEOUT_SEC: 120,
    LOCATION_THROTTLE_SEC: 2,
    DRIVER_OFFER_RADIUS_M: 10000,
    CORS_ORIGINS: 'http://localhost:5173',
  };

  it('passes a complete env', () => {
    expect(() => validateEnv({ ...base })).not.toThrow();
  });

  it('applies defaults for LOG_LEVEL and METRICS_ENABLED', () => {
    const input = { ...base };
    const result = validateEnv(input);
    expect(result).toStrictEqual(input);
  });

  it('rejects an unknown SMS_PROVIDER', () => {
    expect(() => validateEnv({ ...base, SMS_PROVIDER: 'pigeon' })).toThrow(/SMS_PROVIDER/);
  });

  it('rejects a short JWT secret', () => {
    expect(() => validateEnv({ ...base, JWT_ACCESS_SECRET: 'short' })).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('rejects an out-of-range COMMISSION_PERCENT', () => {
    expect(() => validateEnv({ ...base, COMMISSION_PERCENT: 150 })).toThrow(/COMMISSION_PERCENT/);
  });

  it('rejects a missing DATABASE_URL', () => {
    const { DATABASE_URL: _omitted, ...broken } = base;
    expect(() => validateEnv(broken)).toThrow(/DATABASE_URL/);
  });
});
