import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Env } from './env.validation';

export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const parsed = plainToInstance(Env, config, { enableImplicitConversion: true });
  const logLevel = (config.LOG_LEVEL as Env['LOG_LEVEL'] | undefined) ?? 'info';
  const metricsEnabled = (config.METRICS_ENABLED as string) ?? 'true';
  parsed.LOG_LEVEL = logLevel;
  parsed.METRICS_ENABLED = metricsEnabled;

  const errors = validateSync(parsed, { skipMissingProperties: false });
  if (errors.length > 0) {
    const formatted = errors
      .map((e) => `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  return config;
}

export type AppEnv = {
  nodeEnv: string;
  port: number;
  corsOrigins: string[];
  logLevel: string;
  metricsEnabled: boolean;
};

export function appEnv(configService: {
  get<T = unknown>(key: string, defaultValue?: T): T;
}): AppEnv {
  const corsRaw = configService.get<string>('CORS_ORIGINS', 'http://localhost:5173');
  const metricsRaw = configService.get<string>('METRICS_ENABLED', 'true');
  return {
    nodeEnv: configService.get<string>('NODE_ENV', 'development'),
    port: configService.get<number>('PORT', 3000),
    corsOrigins: corsRaw
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    logLevel: configService.get<string>('LOG_LEVEL', 'info'),
    metricsEnabled: metricsRaw === 'true',
  };
}
