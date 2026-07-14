import { UnauthorizedException } from '@nestjs/common';
import { NotificationType, Role } from '../../../generated/prisma';
import { AuthService } from './auth.service';

// mfa.service imports otplib's functional API, which pulls in an ESM-only
// @scure/base dependency Jest's default CJS transform can't parse. This spec
// injects its own plain mfaService mock (below); a factory is required here
// (not just jest.mock(path)) because auto-mocking still loads the real
// module once to infer its shape.
jest.mock('../../common/services/mfa.service', () => ({
  MfaService: jest.fn(),
}));

function buildUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 'user-1',
    email: 'user@example.com',
    passwordHash: 'hashed-password',
    role: Role.NEWS_REPORTER,
    profileData: {},
    isActive: true,
    mustChangePassword: false,
    failedLoginAttempts: 0,
    lockedUntil: null,
    mfaEnabled: false,
    mfaSecret: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: {
    findByEmail: jest.Mock;
    findById: jest.Mock;
    resetLoginAttempts: jest.Mock;
    recordFailedLogin: jest.Mock;
    update: jest.Mock;
    setPassword: jest.Mock;
  };
  let refreshTokens: {
    countActiveForUser: jest.Mock;
    create: jest.Mock;
    revokeAllForUser: jest.Mock;
    findValidByHash: jest.Mock;
    revokeById: jest.Mock;
  };
  let passwordResetTokens: {
    create: jest.Mock;
    findValidByHash: jest.Mock;
    markUsed: jest.Mock;
  };
  let hashService: {
    compare: jest.Mock;
    hash: jest.Mock;
    generateOpaqueToken: jest.Mock;
    sha256: jest.Mock;
  };
  let mfaService: {
    generateSecret: jest.Mock;
    generateQrCodeDataUrl: jest.Mock;
    verifyToken: jest.Mock;
  };
  let tokenService: {
    signAccessToken: jest.Mock;
    signMfaChallengeToken: jest.Mock;
    signMfaSetupToken: jest.Mock;
    refreshTokenTtlMs: jest.Mock;
  };
  let auditLog: { record: jest.Mock };
  let notifications: { notify: jest.Mock };

  const meta = { ipAddress: '127.0.0.1', userAgent: 'jest' };

  beforeEach(() => {
    usersRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      resetLoginAttempts: jest.fn(),
      recordFailedLogin: jest.fn(),
      update: jest.fn((id: string, data: Record<string, unknown>) =>
        Promise.resolve(buildUser({ id, ...data })),
      ),
      setPassword: jest.fn(),
    };
    refreshTokens = {
      countActiveForUser: jest.fn().mockResolvedValue(0),
      create: jest.fn(),
      revokeAllForUser: jest.fn(),
      findValidByHash: jest.fn(),
      revokeById: jest.fn(),
    };
    passwordResetTokens = {
      create: jest.fn(),
      findValidByHash: jest.fn(),
      markUsed: jest.fn(),
    };
    hashService = {
      compare: jest.fn().mockResolvedValue(true),
      hash: jest.fn().mockResolvedValue('new-hash'),
      generateOpaqueToken: jest
        .fn()
        .mockReturnValue({ token: 'raw-token', tokenHash: 'hashed-token' }),
      sha256: jest.fn().mockReturnValue('hashed-token'),
    };
    mfaService = {
      generateSecret: jest.fn().mockReturnValue('MFASECRET'),
      generateQrCodeDataUrl: jest
        .fn()
        .mockResolvedValue('data:image/png;base64,x'),
      verifyToken: jest.fn().mockResolvedValue(true),
    };
    tokenService = {
      signAccessToken: jest.fn().mockResolvedValue('access-token'),
      signMfaChallengeToken: jest.fn().mockResolvedValue('challenge-token'),
      signMfaSetupToken: jest.fn().mockResolvedValue('setup-token'),
      refreshTokenTtlMs: jest.fn().mockReturnValue(7 * 24 * 60 * 60 * 1000),
    };
    auditLog = { record: jest.fn() };
    notifications = { notify: jest.fn() };

    service = new AuthService(
      usersRepository as any,
      refreshTokens as any,
      passwordResetTokens as any,
      hashService,
      mfaService,
      tokenService as any,
      auditLog as any,
      notifications as any,
    );
  });

  describe('login', () => {
    it('rejects an unknown email with a generic error (no user enumeration)', async () => {
      usersRepository.findByEmail.mockResolvedValue(null);

      await expect(
        service.login('nobody@example.com', 'pw', false, meta),
      ).rejects.toThrow(UnauthorizedException);
      await expect(
        service.login('nobody@example.com', 'pw', false, meta),
      ).rejects.toThrow('Invalid email or password.');
    });

    it('rejects a locked account', async () => {
      usersRepository.findByEmail.mockResolvedValue(
        buildUser({ lockedUntil: new Date(Date.now() + 60 * 1000) }),
      );

      await expect(
        service.login('user@example.com', 'pw', false, meta),
      ).rejects.toThrow(/locked/i);
    });

    it('locks the account after the 5th consecutive failed attempt', async () => {
      usersRepository.findByEmail.mockResolvedValue(
        buildUser({ failedLoginAttempts: 4 }),
      );
      hashService.compare.mockResolvedValue(false);

      await expect(
        service.login('user@example.com', 'wrong', false, meta),
      ).rejects.toThrow(UnauthorizedException);

      expect(usersRepository.recordFailedLogin).toHaveBeenCalledWith(
        'user-1',
        5,
        expect.any(Date),
      );
      expect(auditLog.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'ACCOUNT_LOCKED' }),
      );
    });

    it('does not lock the account before the 5th failed attempt', async () => {
      usersRepository.findByEmail.mockResolvedValue(
        buildUser({ failedLoginAttempts: 1 }),
      );
      hashService.compare.mockResolvedValue(false);

      await expect(
        service.login('user@example.com', 'wrong', false, meta),
      ).rejects.toThrow(UnauthorizedException);

      expect(usersRepository.recordFailedLogin).toHaveBeenCalledWith(
        'user-1',
        2,
        null,
      );
    });

    it('requires MFA setup for a Super Admin who has not enabled it yet', async () => {
      usersRepository.findByEmail.mockResolvedValue(
        buildUser({ role: Role.SUPER_ADMIN, mfaEnabled: false }),
      );

      const result = await service.login(
        'user@example.com',
        'correct',
        false,
        meta,
      );

      expect(result.kind).toBe('mfa_setup_required');
      expect(tokenService.signAccessToken).not.toHaveBeenCalled();
    });

    it('requires an MFA challenge for a Super Admin who already enabled it', async () => {
      usersRepository.findByEmail.mockResolvedValue(
        buildUser({ role: Role.SUPER_ADMIN, mfaEnabled: true }),
      );

      const result = await service.login(
        'user@example.com',
        'correct',
        false,
        meta,
      );

      expect(result).toEqual({
        kind: 'mfa_required',
        challengeToken: 'challenge-token',
      });
    });

    it('issues a session directly for a reporter (no MFA required)', async () => {
      usersRepository.findByEmail.mockResolvedValue(buildUser());

      const result = await service.login(
        'user@example.com',
        'correct',
        false,
        meta,
      );

      expect(result.kind).toBe('session');
      expect(refreshTokens.create).toHaveBeenCalled();
    });

    it('notifies the user when a concurrent session is detected on login', async () => {
      usersRepository.findByEmail.mockResolvedValue(buildUser());
      refreshTokens.countActiveForUser.mockResolvedValue(1);

      await service.login('user@example.com', 'correct', false, meta);

      expect(auditLog.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'CONCURRENT_SESSION_DETECTED' }),
      );
      expect(notifications.notify).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          type: NotificationType.CONCURRENT_SESSION_DETECTED,
        }),
      );
    });

    it('does not notify when there is no prior active session', async () => {
      usersRepository.findByEmail.mockResolvedValue(buildUser());
      refreshTokens.countActiveForUser.mockResolvedValue(0);

      await service.login('user@example.com', 'correct', false, meta);

      expect(notifications.notify).not.toHaveBeenCalled();
    });
  });

  describe('changePassword', () => {
    it('rejects an incorrect current password', async () => {
      usersRepository.findById.mockResolvedValue(buildUser());
      hashService.compare.mockResolvedValue(false);

      await expect(
        service.changePassword('user-1', 'wrong', 'newpass'),
      ).rejects.toThrow(UnauthorizedException);
      expect(usersRepository.setPassword).not.toHaveBeenCalled();
    });

    it('updates the password, revokes sessions, and notifies the user', async () => {
      usersRepository.findById.mockResolvedValue(buildUser());
      hashService.compare.mockResolvedValue(true);

      await service.changePassword('user-1', 'correct', 'newpass');

      expect(usersRepository.setPassword).toHaveBeenCalledWith(
        'user-1',
        'new-hash',
        false,
      );
      expect(refreshTokens.revokeAllForUser).toHaveBeenCalledWith('user-1');
      expect(notifications.notify).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ type: NotificationType.PASSWORD_CHANGED }),
      );
    });
  });
});
