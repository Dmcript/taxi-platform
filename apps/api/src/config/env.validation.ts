import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  Validate,
  isURL,
} from 'class-validator';

const SMS_PROVIDER = ['mock', 'smsru', 'twilio'] as const;
const MAPS_PROVIDER = ['mock', 'yandex', 'google'] as const;
const PAYMENT_PROVIDER = ['mock', 'yookassa', 'stripe'] as const;
const STORAGE_PROVIDER = ['minio', 's3'] as const;
const CALL_PROVIDER = ['mock', 'voximplant'] as const;

/** Allows local addresses like http://localhost:9000 which class-validator's isURL rejects by default. */
@ValidatorConstraint({ name: 'isLooseUrl', async: false })
class LooseUrlConstraint implements ValidatorConstraintInterface {
  validate(value: string): boolean {
    return isURL(value, { require_tld: false });
  }

  defaultMessage(): string {
    return 'value must be a valid URL (local hosts allowed)';
  }
}

export class Env {
  @IsIn(['development', 'production', 'test'])
  NODE_ENV!: 'development' | 'production' | 'test';

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT!: number;

  @IsString()
  @MinLength(1)
  DATABASE_URL!: string;

  @IsString()
  @MinLength(1)
  REDIS_URL!: string;

  @IsString()
  @MinLength(16)
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @MinLength(16)
  JWT_REFRESH_SECRET!: string;

  @IsInt()
  @Min(60)
  JWT_ACCESS_TTL!: number;

  @IsInt()
  @Min(3600)
  JWT_REFRESH_TTL!: number;

  @IsIn(SMS_PROVIDER)
  SMS_PROVIDER!: (typeof SMS_PROVIDER)[number];

  @IsOptional()
  @Validate(LooseUrlConstraint)
  SMSRU_API_URL?: string;

  SMSRU_API_KEY?: string;
  TWILIO_SID?: string;
  TWILIO_TOKEN?: string;
  TWILIO_FROM?: string;

  @IsIn(MAPS_PROVIDER)
  MAPS_PROVIDER!: (typeof MAPS_PROVIDER)[number];

  YANDEX_MAPS_KEY?: string;
  GOOGLE_MAPS_KEY?: string;

  @IsIn(PAYMENT_PROVIDER)
  PAYMENT_PROVIDER!: (typeof PAYMENT_PROVIDER)[number];

  YOOKASSA_SHOP_ID?: string;
  YOOKASSA_SECRET?: string;
  YOOKASSA_WEBHOOK_SECRET?: string;
  STRIPE_SECRET?: string;
  STRIPE_WEBHOOK_SECRET?: string;

  @IsIn(STORAGE_PROVIDER)
  STORAGE_PROVIDER!: (typeof STORAGE_PROVIDER)[number];

  S3_ENDPOINT?: string;
  S3_BUCKET?: string;
  S3_ACCESS_KEY?: string;
  S3_SECRET_KEY?: string;
  S3_PUBLIC_URL?: string;

  FCM_PROJECT_ID?: string;
  FCM_CLIENT_EMAIL?: string;
  FCM_PRIVATE_KEY?: string;

  @IsIn(CALL_PROVIDER)
  CALL_PROVIDER!: (typeof CALL_PROVIDER)[number];

  VOXIMPLANT_KEY?: string;

  @IsInt()
  @Min(0)
  @Max(100)
  COMMISSION_PERCENT!: number;

  @IsInt()
  @Min(5)
  ORDER_OFFER_TIMEOUT_SEC!: number;

  @IsInt()
  @Min(30)
  ORDER_FALLBACK_TIMEOUT_SEC!: number;

  @IsInt()
  @Min(1)
  LOCATION_THROTTLE_SEC!: number;

  @IsInt()
  @Min(100)
  DRIVER_OFFER_RADIUS_M!: number;

  @IsString()
  @MinLength(1)
  CORS_ORIGINS!: string;

  @IsIn(['fatal', 'error', 'warn', 'info', 'debug', 'trace'])
  LOG_LEVEL!: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';

  @IsIn(['true', 'false'])
  METRICS_ENABLED!: string;
}

export const envSchema = { Env };
