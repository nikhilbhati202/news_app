import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { CookieOptions } from 'express';
import { User } from '../../../generated/prisma';
import {
  AccessTokenPayload,
  MfaChallengePayload,
} from './interfaces/jwt-payload.interface';

interface MfaSetupPayload {
  sub: string;
  type: 'mfa_setup';
}

const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  get accessCookieName() {
    return ACCESS_COOKIE;
  }

  get refreshCookieName() {
    return REFRESH_COOKIE;
  }

  signAccessToken(user: Pick<User, 'id' | 'email' | 'role'>): Promise<string> {
    const payload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      type: 'access',
    };
    return this.jwtService.signAsync(payload, {
      secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn:
        parseDurationToMs(this.config.getOrThrow<string>('JWT_ACCESS_EXPIRY')) /
        1000,
    });
  }

  signMfaSetupToken(userId: string): Promise<string> {
    const payload: MfaSetupPayload = { sub: userId, type: 'mfa_setup' };
    return this.jwtService.signAsync(payload, {
      secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: '10m',
    });
  }

  async verifyMfaSetupToken(token: string): Promise<MfaSetupPayload> {
    const payload = await this.verify<MfaSetupPayload>(token);
    if (payload.type !== 'mfa_setup') {
      throw new UnauthorizedException('Invalid MFA setup token.');
    }
    return payload;
  }

  signMfaChallengeToken(userId: string, rememberMe: boolean): Promise<string> {
    const payload: MfaChallengePayload = {
      sub: userId,
      type: 'mfa_challenge',
      rememberMe,
    };
    return this.jwtService.signAsync(payload, {
      secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: '10m',
    });
  }

  async verifyMfaChallengeToken(token: string): Promise<MfaChallengePayload> {
    const payload = await this.verify<MfaChallengePayload>(token);
    if (payload.type !== 'mfa_challenge') {
      throw new UnauthorizedException('Invalid MFA challenge token.');
    }
    return payload;
  }

  refreshTokenTtlMs(rememberMe: boolean): number {
    const raw = rememberMe
      ? this.config.getOrThrow<string>('JWT_REFRESH_EXPIRY_REMEMBER_ME')
      : this.config.getOrThrow<string>('JWT_REFRESH_EXPIRY');
    return parseDurationToMs(raw);
  }

  private async verify<T extends object>(token: string): Promise<T> {
    try {
      return await this.jwtService.verifyAsync<T>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Token expired or invalid.');
    }
  }

  private baseCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.get<string>('NODE_ENV') === 'production',
      sameSite: 'strict',
      path: '/',
    };
  }

  accessCookieOptions(): CookieOptions {
    return {
      ...this.baseCookieOptions(),
      maxAge: parseDurationToMs(
        this.config.getOrThrow<string>('JWT_ACCESS_EXPIRY'),
      ),
    };
  }

  refreshCookieOptions(rememberMe: boolean): CookieOptions {
    return {
      ...this.baseCookieOptions(),
      path: '/api/v1/auth',
      maxAge: this.refreshTokenTtlMs(rememberMe),
    };
  }

  clearCookieOptions(): CookieOptions {
    return { ...this.baseCookieOptions(), maxAge: 0 };
  }

  clearRefreshCookieOptions(): CookieOptions {
    return { ...this.baseCookieOptions(), path: '/api/v1/auth', maxAge: 0 };
  }
}

function parseDurationToMs(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value.trim());
  if (!match) {
    throw new Error(
      `Invalid duration format: "${value}". Expected e.g. "15m", "7d".`,
    );
  }
  const amount = Number(match[1]);
  const unitMs: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * unitMs[match[2]];
}
