import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { HashService } from '../../common/services/hash.service';
import { MfaService } from '../../common/services/mfa.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { NotificationType, Role, User } from '../../../generated/prisma';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersRepository } from '../users/users.repository';
import { PasswordResetTokenRepository } from './repositories/password-reset-token.repository';
import { RefreshTokenRepository } from './repositories/refresh-token.repository';
import { TokenService } from './token.service';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
const GENERIC_CREDENTIALS_ERROR = 'Invalid email or password.';

export interface RequestMeta {
  ipAddress?: string;
  userAgent?: string;
}

export type LoginResult =
  | { kind: 'session'; session: SessionTokens; user: PublicUser }
  | { kind: 'mfa_required'; challengeToken: string }
  | {
      kind: 'mfa_setup_required';
      setupToken: string;
      qrCodeDataUrl: string;
      secret: string;
    };

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  rememberMe: boolean;
}

export interface PublicUser {
  id: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
  mfaEnabled: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly passwordResetTokens: PasswordResetTokenRepository,
    private readonly hashService: HashService,
    private readonly mfaService: MfaService,
    private readonly tokenService: TokenService,
    private readonly auditLog: AuditLogService,
    private readonly notifications: NotificationsService,
  ) {}

  async login(
    email: string,
    password: string,
    rememberMe: boolean,
    meta: RequestMeta,
  ) {
    const user = await this.usersRepository.findByEmail(email);

    if (!user || !user.isActive) {
      await this.auditLog.record({
        action: 'LOGIN_FAILED',
        entityType: 'User',
        metadata: { email, reason: !user ? 'not_found' : 'inactive' },
        ipAddress: meta.ipAddress,
      });
      throw new UnauthorizedException(GENERIC_CREDENTIALS_ERROR);
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.auditLog.record({
        actorId: user.id,
        action: 'LOGIN_BLOCKED_LOCKED',
        entityType: 'User',
        entityId: user.id,
        ipAddress: meta.ipAddress,
      });
      throw new UnauthorizedException(
        `Account locked due to repeated failed attempts. Try again after ${user.lockedUntil.toISOString()}.`,
      );
    }

    const passwordValid = await this.hashService.compare(
      password,
      user.passwordHash,
    );
    if (!passwordValid) {
      await this.registerFailedAttempt(user, meta);
      throw new UnauthorizedException(GENERIC_CREDENTIALS_ERROR);
    }

    await this.usersRepository.resetLoginAttempts(user.id);

    if (user.role === Role.SUPER_ADMIN && !user.mfaEnabled) {
      return this.beginMfaSetup(user);
    }

    if (user.role === Role.SUPER_ADMIN && user.mfaEnabled) {
      await this.auditLog.record({
        actorId: user.id,
        action: 'LOGIN_PASSWORD_OK_AWAITING_MFA',
        entityType: 'User',
        entityId: user.id,
        ipAddress: meta.ipAddress,
      });
      const challengeToken = await this.tokenService.signMfaChallengeToken(
        user.id,
        rememberMe,
      );
      return { kind: 'mfa_required', challengeToken } satisfies LoginResult;
    }

    return this.issueSession(user, rememberMe, meta, 'LOGIN_SUCCESS');
  }

  async completeMfaLogin(
    challengeToken: string,
    code: string,
    meta: RequestMeta,
  ) {
    const payload =
      await this.tokenService.verifyMfaChallengeToken(challengeToken);
    const user = await this.usersRepository.findById(payload.sub);

    if (!user || !user.isActive || !user.mfaEnabled || !user.mfaSecret) {
      throw new UnauthorizedException('MFA challenge is no longer valid.');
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
      throw new UnauthorizedException('Invalid authentication code.');
    }

    return this.issueSession(
      user,
      payload.rememberMe,
      meta,
      'LOGIN_SUCCESS_MFA',
    );
  }

  async enableMfa(setupToken: string, code: string, meta: RequestMeta) {
    const payload = await this.tokenService.verifyMfaSetupToken(setupToken);
    const user = await this.usersRepository.findById(payload.sub);

    if (!user || !user.isActive || !user.mfaSecret) {
      throw new UnauthorizedException('MFA setup session is no longer valid.');
    }
    if (user.mfaEnabled) {
      throw new ConflictException('MFA is already enabled for this account.');
    }

    const valid = await this.mfaService.verifyToken(user.mfaSecret, code);
    if (!valid) {
      throw new UnauthorizedException('Invalid authentication code.');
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

  async refresh(rawRefreshToken: string, meta: RequestMeta) {
    const tokenHash = this.hashService.sha256(rawRefreshToken);
    const existing = await this.refreshTokens.findValidByHash(tokenHash);

    if (!existing) {
      throw new UnauthorizedException('Session expired. Please log in again.');
    }

    // Rotation: the old token is single-use — revoke it before issuing the replacement.
    await this.refreshTokens.revokeById(existing.id);

    if (!existing.user.isActive) {
      throw new ForbiddenException('This account has been disabled.');
    }

    return this.issueSession(
      existing.user,
      existing.rememberMe,
      meta,
      'TOKEN_REFRESHED',
      false,
    );
  }

  async logout(rawRefreshToken: string | undefined) {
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

  /** Revokes every active session for a user — e.g. when an admin disables their account. */
  revokeAllSessions(userId: string) {
    return this.refreshTokens.revokeAllForUser(userId);
  }

  async forgotPassword(email: string) {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) {
      // Deliberately silent: the response is identical whether or not the account exists.
      return;
    }

    const token = await this.issuePasswordResetToken(user.id);

    await this.auditLog.record({
      actorId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      entityType: 'User',
      entityId: user.id,
    });

    // Phase 8 (Notification Module) wires this to real email delivery.
    console.log(`[dev] Password reset token for ${email}: ${token}`);
  }

  /**
   * Shared by forgotPassword() and reporter onboarding (ReportersService) —
   * both need a single-use, time-limited token the recipient exchanges via
   * POST /auth/reset-password to set a password themselves.
   */
  async issuePasswordResetToken(userId: string): Promise<string> {
    const { token, tokenHash } = this.hashService.generateOpaqueToken();
    await this.passwordResetTokens.create({
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    });
    return token;
  }

  async resetPassword(rawToken: string, newPassword: string) {
    const tokenHash = this.hashService.sha256(rawToken);
    const existing = await this.passwordResetTokens.findValidByHash(tokenHash);

    if (!existing) {
      throw new UnauthorizedException('Reset link is invalid or has expired.');
    }

    const passwordHash = await this.hashService.hash(newPassword);
    await this.usersRepository.setPassword(
      existing.userId,
      passwordHash,
      false,
    );
    await this.passwordResetTokens.markUsed(existing.id);
    await this.refreshTokens.revokeAllForUser(existing.userId);

    await this.auditLog.record({
      actorId: existing.userId,
      action: 'PASSWORD_RESET_COMPLETED',
      entityType: 'User',
      entityId: existing.userId,
    });
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Session invalid.');
    }

    const valid = await this.hashService.compare(
      currentPassword,
      user.passwordHash,
    );
    if (!valid) {
      throw new UnauthorizedException('Current password is incorrect.');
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
      type: NotificationType.PASSWORD_CHANGED,
      title: 'Password changed',
      body: "Your password was just changed. If this wasn't you, contact your administrator immediately.",
    });
  }

  async getPublicProfile(userId: string): Promise<PublicUser> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Session invalid.');
    }
    return toPublicUser(user);
  }

  private async registerFailedAttempt(user: User, meta: RequestMeta) {
    const attempts = user.failedLoginAttempts + 1;
    const lockedUntil =
      attempts >= MAX_FAILED_ATTEMPTS
        ? new Date(Date.now() + LOCKOUT_DURATION_MS)
        : null;

    await this.usersRepository.recordFailedLogin(
      user.id,
      attempts,
      lockedUntil,
    );

    await this.auditLog.record({
      actorId: user.id,
      action: lockedUntil ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
      entityType: 'User',
      entityId: user.id,
      metadata: { attempts },
      ipAddress: meta.ipAddress,
    });
  }

  private async beginMfaSetup(user: User): Promise<LoginResult> {
    const secret = this.mfaService.generateSecret();
    await this.usersRepository.update(user.id, { mfaSecret: secret });

    const setupToken = await this.tokenService.signMfaSetupToken(user.id);
    const qrCodeDataUrl = await this.mfaService.generateQrCodeDataUrl(
      user.email,
      secret,
    );

    return { kind: 'mfa_setup_required', setupToken, qrCodeDataUrl, secret };
  }

  private async issueSession(
    user: User,
    rememberMe: boolean,
    meta: RequestMeta,
    auditAction: string,
    checkConcurrentSessions = true,
  ): Promise<LoginResult> {
    if (checkConcurrentSessions) {
      const activeSessions = await this.refreshTokens.countActiveForUser(
        user.id,
      );
      if (activeSessions > 0) {
        await this.auditLog.record({
          actorId: user.id,
          action: 'CONCURRENT_SESSION_DETECTED',
          entityType: 'User',
          entityId: user.id,
          ipAddress: meta.ipAddress,
        });

        await this.notifications.notify(user.id, {
          type: NotificationType.CONCURRENT_SESSION_DETECTED,
          title: 'New sign-in detected',
          body: 'Your account was signed in from another session while an existing session was still active.',
        });
      }
    }

    const accessToken = await this.tokenService.signAccessToken(user);
    const { token: refreshToken, tokenHash } =
      this.hashService.generateOpaqueToken();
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
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
    mfaEnabled: user.mfaEnabled,
  };
}
