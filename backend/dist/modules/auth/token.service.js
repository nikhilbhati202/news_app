"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';
let TokenService = class TokenService {
    jwtService;
    config;
    constructor(jwtService, config) {
        this.jwtService = jwtService;
        this.config = config;
    }
    get accessCookieName() {
        return ACCESS_COOKIE;
    }
    get refreshCookieName() {
        return REFRESH_COOKIE;
    }
    signAccessToken(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            type: 'access',
        };
        return this.jwtService.signAsync(payload, {
            secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
            expiresIn: parseDurationToMs(this.config.getOrThrow('JWT_ACCESS_EXPIRY')) /
                1000,
        });
    }
    signMfaSetupToken(userId) {
        const payload = { sub: userId, type: 'mfa_setup' };
        return this.jwtService.signAsync(payload, {
            secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
            expiresIn: '10m',
        });
    }
    async verifyMfaSetupToken(token) {
        const payload = await this.verify(token);
        if (payload.type !== 'mfa_setup') {
            throw new common_1.UnauthorizedException('Invalid MFA setup token.');
        }
        return payload;
    }
    signMfaChallengeToken(userId, rememberMe) {
        const payload = {
            sub: userId,
            type: 'mfa_challenge',
            rememberMe,
        };
        return this.jwtService.signAsync(payload, {
            secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
            expiresIn: '10m',
        });
    }
    async verifyMfaChallengeToken(token) {
        const payload = await this.verify(token);
        if (payload.type !== 'mfa_challenge') {
            throw new common_1.UnauthorizedException('Invalid MFA challenge token.');
        }
        return payload;
    }
    refreshTokenTtlMs(rememberMe) {
        const raw = rememberMe
            ? this.config.getOrThrow('JWT_REFRESH_EXPIRY_REMEMBER_ME')
            : this.config.getOrThrow('JWT_REFRESH_EXPIRY');
        return parseDurationToMs(raw);
    }
    async verify(token) {
        try {
            return await this.jwtService.verifyAsync(token, {
                secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Token expired or invalid.');
        }
    }
    baseCookieOptions() {
        return {
            httpOnly: true,
            secure: this.config.get('NODE_ENV') === 'production',
            sameSite: 'strict',
            path: '/',
        };
    }
    accessCookieOptions() {
        return {
            ...this.baseCookieOptions(),
            maxAge: parseDurationToMs(this.config.getOrThrow('JWT_ACCESS_EXPIRY')),
        };
    }
    refreshCookieOptions(rememberMe) {
        return {
            ...this.baseCookieOptions(),
            path: '/api/v1/auth',
            maxAge: this.refreshTokenTtlMs(rememberMe),
        };
    }
    clearCookieOptions() {
        return { ...this.baseCookieOptions(), maxAge: 0 };
    }
    clearRefreshCookieOptions() {
        return { ...this.baseCookieOptions(), path: '/api/v1/auth', maxAge: 0 };
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], TokenService);
function parseDurationToMs(value) {
    const match = /^(\d+)([smhd])$/.exec(value.trim());
    if (!match) {
        throw new Error(`Invalid duration format: "${value}". Expected e.g. "15m", "7d".`);
    }
    const amount = Number(match[1]);
    const unitMs = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000,
    };
    return amount * unitMs[match[2]];
}
//# sourceMappingURL=token.service.js.map