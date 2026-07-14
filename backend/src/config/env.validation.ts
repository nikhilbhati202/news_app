import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  validateSync,
} from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsIn(Object.values(Environment))
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @Min(0)
  @Max(65535)
  PORT: number = 4000;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  REDIS_URL: string;

  // Consumed starting Phase 3 (Authentication module); validated here so
  // docker-compose/.env stay authoritative for the whole app from Phase 2 onward.
  @IsString()
  JWT_ACCESS_SECRET: string;

  @IsString()
  JWT_REFRESH_SECRET: string;

  @IsString()
  JWT_ACCESS_EXPIRY: string = '15m';

  @IsString()
  JWT_REFRESH_EXPIRY: string = '7d';

  @IsString()
  JWT_REFRESH_EXPIRY_REMEMBER_ME: string = '30d';

  // Consumed starting Phase 5 (News Management module — media upload).
  @IsString()
  CLOUDINARY_CLOUD_NAME: string;

  @IsString()
  CLOUDINARY_API_KEY: string;

  @IsString()
  CLOUDINARY_API_SECRET: string;

  // Required (not optional): both SameOriginGuard and main.ts's CORS setup
  // fail closed only when this is actually set — an unset value used to let
  // both silently fail open instead.
  @IsUrl({ require_tld: false })
  CORS_ORIGIN: string;

  // Consumed starting Phase 9 (Public Website — ISR revalidation on publish).
  // Both optional: SiteRevalidationService no-ops without REVALIDATE_SECRET
  // (e.g. local backend-only dev), so publishing never breaks on a missing config.
  @IsOptional()
  @IsUrl({ require_tld: false })
  FRONTEND_INTERNAL_URL?: string;

  @IsOptional()
  @IsString()
  REVALIDATE_SECRET?: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    const messages = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Environment validation failed: ${messages}`);
  }

  return validated;
}
