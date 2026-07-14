import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { CookieOptions } from 'express';
import { User } from '../../../generated/prisma';
import { MfaChallengePayload } from './interfaces/jwt-payload.interface';
interface MfaSetupPayload {
    sub: string;
    type: 'mfa_setup';
}
export declare class TokenService {
    private readonly jwtService;
    private readonly config;
    constructor(jwtService: JwtService, config: ConfigService);
    get accessCookieName(): string;
    get refreshCookieName(): string;
    signAccessToken(user: Pick<User, 'id' | 'email' | 'role'>): Promise<string>;
    signMfaSetupToken(userId: string): Promise<string>;
    verifyMfaSetupToken(token: string): Promise<MfaSetupPayload>;
    signMfaChallengeToken(userId: string, rememberMe: boolean): Promise<string>;
    verifyMfaChallengeToken(token: string): Promise<MfaChallengePayload>;
    refreshTokenTtlMs(rememberMe: boolean): number;
    private verify;
    private baseCookieOptions;
    accessCookieOptions(): CookieOptions;
    refreshCookieOptions(rememberMe: boolean): CookieOptions;
    clearCookieOptions(): CookieOptions;
    clearRefreshCookieOptions(): CookieOptions;
}
export {};
