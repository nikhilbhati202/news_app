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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const hash_service_1 = require("../../common/services/hash.service");
const mfa_service_1 = require("../../common/services/mfa.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
const prisma_1 = require("../../../generated/prisma");
const notifications_service_1 = require("../notifications/notifications.service");
const users_repository_1 = require("../users/users.repository");
const password_reset_token_repository_1 = require("./repositories/password-reset-token.repository");
const refresh_token_repository_1 = require("./repositories/refresh-token.repository");
const token_service_1 = require("./token.service");
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
const GENERIC_CREDENTIALS_ERROR = 'Invalid email or password.';
let AuthService = class AuthService {
    usersRepository;
    refreshTokens;
    passwordResetTokens;
    hashService;
    mfaService;
    tokenService;
    auditLog;
    notifications;
    constructor(usersRepository, refreshTokens, passwordResetTokens, hashService, mfaService, tokenService, auditLog, notifications) {
        this.usersRepository = usersRepository;
        this.refreshTokens = refreshTokens;
        this.passwordResetTokens = passwordResetTokens;
        this.hashService = hashService;
        this.mfaService = mfaService;
        this.tokenService = tokenService;
        this.auditLog = auditLog;
        this.notifications = notifications;
    }
    async login(email, password, rememberMe, meta) {
        const user = await this.usersRepository.findByEmail(email);
        if (!user || !user.isActive) {
            await this.auditLog.record({
                action: 'LOGIN_FAILED',
                entityType: 'User',
                metadata: { email, reason: !user ? 'not_found' : 'inactive' },
                ipAddress: meta.ipAddress,
            });
            throw new common_1.UnauthorizedException(GENERIC_CREDENTIALS_ERROR);
        }
        if (user.lockedUntil && user.lockedUntil > new Date()) {
            await this.auditLog.record({
                actorId: user.id,
                action: 'LOGIN_BLOCKED_LOCKED',
                entityType: 'User',
                entityId: user.id,
                ipAddress: meta.ipAddress,
            });
            throw new common_1.UnauthorizedException(`Account locked due to repeated failed attempts. Try again after ${user.lockedUntil.toISOString()}.`);
        }
        const passwordValid = await this.hashService.compare(password, user.passwordHash);
        if (!passwordValid) {
            await this.registerFailedAttempt(user, meta);
            throw new common_1.UnauthorizedException(GENERIC_CREDENTIALS_ERROR);
        }
        await this.usersRepository.resetLoginAttempts(user.id);
        if (user.role === prisma_1.Role.SUPER_ADMIN && !user.mfaEnabled) {
            return this.beginMfaSetup(user);
        }
        if (user.role === prisma_1.Role.SUPER_ADMIN && user.mfaEnabled) {
            await this.auditLog.record({
                actorId: user.id,
                action: 'LOGIN_PASSWORD_OK_AWAITING_MFA',
                entityType: 'User',
                entityId: user.id,
                ipAddress: meta.ipAddress,
            });
            const challengeToken = await this.tokenService.signMfaChallengeToken(user.id, rememberMe);
            return { kind: 'mfa_required', challengeToken };
        }
        return this.issueSession(user, rememberMe, meta, 'LOGIN_SUCCESS');
    }
    async completeMfaLogin(challengeToken, code, meta) {
        const payload = await this.tokenService.verifyMfaChallengeToken(challengeToken);
        const user = await this.usersRepository.findById(payload.sub);
        if (!user || !user.isActive || !user.mfaEnabled || !user.mfaSecret) {
            throw new common_1.UnauthorizedException('MFA challenge is no longer valid.');
        }
        const valid = await this.mfaService.verifyToken(user.mfaSecret, code);
        if (!valid) {
            await this.auditLog.record({
                actorId: user.id,
                action: 'MFA_CODE_REJECTED',
                entityType: 'User',
                entityId: user.id,
                ipAddress: meta.ipAddress,
            });
            throw new common_1.UnauthorizedException('Invalid authentication code.');
        }
        return this.issueSession(user, payload.rememberMe, meta, 'LOGIN_SUCCESS_MFA');
    }
    async enableMfa(setupToken, code, meta) {
        const payload = await this.tokenService.verifyMfaSetupToken(setupToken);
        const user = await this.usersRepository.findById(payload.sub);
        if (!user || !user.isActive || !user.mfaSecret) {
            throw new common_1.UnauthorizedException('MFA setup session is no longer valid.');
        }
        if (user.mfaEnabled) {
            throw new common_1.ConflictException('MFA is already enabled for this account.');
        }
        const valid = await this.mfaService.verifyToken(user.mfaSecret, code);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid authentication code.');
        }
        const updated = await this.usersRepository.update(user.id, {
            mfaEnabled: true,
        });
        await this.auditLog.record({
            actorId: user.id,
            action: 'MFA_ENABLED',
            entityType: 'User',
            entityId: user.id,
            ipAddress: meta.ipAddress,
        });
        return this.issueSession(updated, false, meta, 'LOGIN_SUCCESS');
    }
    async refresh(rawRefreshToken, meta) {
        const tokenHash = this.hashService.sha256(rawRefreshToken);
        const existing = await this.refreshTokens.findValidByHash(tokenHash);
        if (!existing) {
            throw new common_1.UnauthorizedException('Session expired. Please log in again.');
        }
        await this.refreshTokens.revokeById(existing.id);
        if (!existing.user.isActive) {
            throw new common_1.ForbiddenException('This account has been disabled.');
        }
        return this.issueSession(existing.user, existing.rememberMe, meta, 'TOKEN_REFRESHED', false);
    }
    async logout(rawRefreshToken) {
        if (!rawRefreshToken) {
            return;
        }
        const tokenHash = this.hashService.sha256(rawRefreshToken);
        const existing = await this.refreshTokens.findValidByHash(tokenHash);
        if (!existing) {
            return;
        }
        await this.refreshTokens.revokeById(existing.id);
        await this.auditLog.record({
            actorId: existing.userId,
            action: 'LOGOUT',
            entityType: 'User',
            entityId: existing.userId,
        });
    }
    revokeAllSessions(userId) {
        return this.refreshTokens.revokeAllForUser(userId);
    }
    async forgotPassword(email) {
        const user = await this.usersRepository.findByEmail(email);
        if (!user) {
            return;
        }
        const token = await this.issuePasswordResetToken(user.id);
        await this.auditLog.record({
            actorId: user.id,
            action: 'PASSWORD_RESET_REQUESTED',
            entityType: 'User',
            entityId: user.id,
        });
        console.log(`[dev] Password reset token for ${email}: ${token}`);
    }
    async issuePasswordResetToken(userId) {
        const { token, tokenHash } = this.hashService.generateOpaqueToken();
        await this.passwordResetTokens.create({
            userId,
            tokenHash,
            expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
        });
        return token;
    }
    async resetPassword(rawToken, newPassword) {
        const tokenHash = this.hashService.sha256(rawToken);
        const existing = await this.passwordResetTokens.findValidByHash(tokenHash);
        if (!existing) {
            throw new common_1.UnauthorizedException('Reset link is invalid or has expired.');
        }
        const passwordHash = await this.hashService.hash(newPassword);
        await this.usersRepository.setPassword(existing.userId, passwordHash, false);
        await this.passwordResetTokens.markUsed(existing.id);
        await this.refreshTokens.revokeAllForUser(existing.userId);
        await this.auditLog.record({
            actorId: existing.userId,
            action: 'PASSWORD_RESET_COMPLETED',
            entityType: 'User',
            entityId: existing.userId,
        });
    }
    async changePassword(userId, currentPassword, newPassword) {
        const user = await this.usersRepository.findById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('Session invalid.');
        }
        const valid = await this.hashService.compare(currentPassword, user.passwordHash);
        if (!valid) {
            throw new common_1.UnauthorizedException('Current password is incorrect.');
        }
        const passwordHash = await this.hashService.hash(newPassword);
        await this.usersRepository.setPassword(userId, passwordHash, false);
        await this.refreshTokens.revokeAllForUser(userId);
        await this.auditLog.record({
            actorId: userId,
            action: 'PASSWORD_CHANGED',
            entityType: 'User',
            entityId: userId,
        });
        await this.notifications.notify(userId, {
            type: prisma_1.NotificationType.PASSWORD_CHANGED,
            title: 'Password changed',
            body: "Your password was just changed. If this wasn't you, contact your administrator immediately.",
        });
    }
    async getPublicProfile(userId) {
        const user = await this.usersRepository.findById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('Session invalid.');
        }
        return toPublicUser(user);
    }
    async registerFailedAttempt(user, meta) {
        const attempts = user.failedLoginAttempts + 1;
        const lockedUntil = attempts >= MAX_FAILED_ATTEMPTS
            ? new Date(Date.now() + LOCKOUT_DURATION_MS)
            : null;
        await this.usersRepository.recordFailedLogin(user.id, attempts, lockedUntil);
        await this.auditLog.record({
            actorId: user.id,
            action: lockedUntil ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
            entityType: 'User',
            entityId: user.id,
            metadata: { attempts },
            ipAddress: meta.ipAddress,
        });
    }
    async beginMfaSetup(user) {
        const secret = this.mfaService.generateSecret();
        await this.usersRepository.update(user.id, { mfaSecret: secret });
        const setupToken = await this.tokenService.signMfaSetupToken(user.id);
        const qrCodeDataUrl = await this.mfaService.generateQrCodeDataUrl(user.email, secret);
        return { kind: 'mfa_setup_required', setupToken, qrCodeDataUrl, secret };
    }
    async issueSession(user, rememberMe, meta, auditAction, checkConcurrentSessions = true) {
        if (checkConcurrentSessions) {
            const activeSessions = await this.refreshTokens.countActiveForUser(user.id);
            if (activeSessions > 0) {
                await this.auditLog.record({
                    actorId: user.id,
                    action: 'CONCURRENT_SESSION_DETECTED',
                    entityType: 'User',
                    entityId: user.id,
                    ipAddress: meta.ipAddress,
                });
                await this.notifications.notify(user.id, {
                    type: prisma_1.NotificationType.CONCURRENT_SESSION_DETECTED,
                    title: 'New sign-in detected',
                    body: 'Your account was signed in from another session while an existing session was still active.',
                });
            }
        }
        const accessToken = await this.tokenService.signAccessToken(user);
        const { token: refreshToken, tokenHash } = this.hashService.generateOpaqueToken();
        const ttlMs = this.tokenService.refreshTokenTtlMs(rememberMe);
        await this.refreshTokens.create({
            userId: user.id,
            tokenHash,
            rememberMe,
            expiresAt: new Date(Date.now() + ttlMs),
            userAgent: meta.userAgent,
            ipAddress: meta.ipAddress,
        });
        await this.auditLog.record({
            actorId: user.id,
            action: auditAction,
            entityType: 'User',
            entityId: user.id,
            ipAddress: meta.ipAddress,
        });
        return {
            kind: 'session',
            session: { accessToken, refreshToken, rememberMe },
            user: toPublicUser(user),
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository,
        refresh_token_repository_1.RefreshTokenRepository,
        password_reset_token_repository_1.PasswordResetTokenRepository,
        hash_service_1.HashService,
        mfa_service_1.MfaService,
        token_service_1.TokenService,
        audit_log_service_1.AuditLogService,
        notifications_service_1.NotificationsService])
], AuthService);
function toPublicUser(user) {
    return {
        id: user.id,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
        mfaEnabled: user.mfaEnabled,
    };
}
//# sourceMappingURL=auth.service.js.map