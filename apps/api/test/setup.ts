/**
 * Jest setupFiles: provides deterministic env defaults for tests.
 * Real variables from the outer environment (CI) always win because
 * every assignment uses ??=.
 */
process.env.NODE_ENV ??= 'test';
process.env.PORT ??= '3000';
process.env.DATABASE_URL ??= 'postgresql://taxi:taxi@localhost:5432/taxi_test?schema=public';
process.env.REDIS_URL ??= 'redis://localhost:6379';
process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-32-chars-min';
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-32-chars-mi';
process.env.JWT_ACCESS_TTL ??= '900';
process.env.JWT_REFRESH_TTL ??= '2592000';
process.env.SMS_PROVIDER ??= 'mock';
process.env.MAPS_PROVIDER ??= 'mock';
process.env.PAYMENT_PROVIDER ??= 'mock';
process.env.STORAGE_PROVIDER ??= 'minio';
process.env.CALL_PROVIDER ??= 'mock';
process.env.COMMISSION_PERCENT ??= '15';
process.env.ORDER_OFFER_TIMEOUT_SEC ??= '30';
process.env.ORDER_FALLBACK_TIMEOUT_SEC ??= '120';
process.env.LOCATION_THROTTLE_SEC ??= '2';
process.env.DRIVER_OFFER_RADIUS_M ??= '10000';
process.env.CORS_ORIGINS ??= 'http://localhost:5173,http://localhost:5174';
process.env.LOG_LEVEL ??= 'fatal';
process.env.METRICS_ENABLED ??= 'true';
