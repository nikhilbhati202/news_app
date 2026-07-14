import { HashService } from '../../common/services/hash.service';
import { MfaService } from '../../common/services/mfa.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { Role } from '../../../generated/prisma';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersRepository } from '../users/users.repository';
import { PasswordResetTokenRepository } from './repositories/password-reset-token.repository';
import { RefreshTokenRepository } from './repositories/refresh-token.repository';
import { TokenService } from './token.service';
export interface RequestMeta {
    ipAddress?: string;
    userAgent?: string;
}
export type LoginResult = {
    kind: 'session';
    session: SessionTokens;
    user: PublicUser;
} | {
    kind: 'mfa_required';
    challengeToken: string;
} | {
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
export declare class AuthService {
    private readonly usersRepository;
    private readonly refreshTokens;
    private readonly passwordResetTokens;
    private readonly hashService;
    private readonly mfaService;
    private readonly tokenService;
    private readonly auditLog;
    private readonly notifications;
    constructor(usersRepository: UsersRepository, refreshTokens: RefreshTokenRepository, passwordResetTokens: PasswordResetTokenRepository, hashService: HashService, mfaService: MfaService, tokenService: TokenService, auditLog: AuditLogService, notifications: NotificationsService);
    login(email: string, password: string, rememberMe: boolean, meta: RequestMeta): Promise<LoginResult>;
    completeMfaLogin(challengeToken: string, code: string, meta: RequestMeta): Promise<LoginResult>;
    enableMfa(setupToken: string, code: string, meta: RequestMeta): Promise<LoginResult>;
    refresh(rawRefreshToken: string, meta: RequestMeta): Promise<LoginResult>;
    logout(rawRefreshToken: string | undefined): Promise<void>;
    revokeAllSessions(userId: string): import("../../../generated/prisma").Prisma.PrismaPromise<import("../../../generated/prisma").Prisma.BatchPayload>;
    forgotPassword(email: string): Promise<void>;
    issuePasswordResetToken(userId: string): Promise<string>;
    resetPassword(rawToken: string, newPassword: string): Promise<void>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
    getPublicProfile(userId: string): Promise<PublicUser>;
    private registerFailedAttempt;
    private beginMfaSetup;
    private issueSession;
}
