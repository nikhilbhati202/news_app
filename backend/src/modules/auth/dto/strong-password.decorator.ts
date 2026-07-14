import { applyDecorators } from '@nestjs/common';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

/** Min 8 chars with upper, lower, digit, and symbol — standard enterprise baseline. */
export function IsStrongPassword() {
  return applyDecorators(
    IsString(),
    MinLength(8),
    MaxLength(128),
    Matches(STRONG_PASSWORD_REGEX, {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one symbol.',
    }),
  );
}
