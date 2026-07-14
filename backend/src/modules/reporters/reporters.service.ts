import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  paginate,
  PaginatedResult,
} from '../../common/interfaces/paginated-result.interface';
import { HashService } from '../../common/services/hash.service';
import { NotificationType, Role, User } from '../../../generated/prisma';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AuthService } from '../auth/auth.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersRepository } from '../users/users.repository';
import { ListReportersQueryDto } from './dto/list-reporters-query.dto';
import { ProvisionReporterDto } from './dto/provision-reporter.dto';

export interface ReporterSummary {
  id: string;
  email: string;
  isActive: boolean;
  mustChangePassword: boolean;
  profileData: unknown;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class ReportersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly hashService: HashService,
    private readonly authService: AuthService,
    private readonly auditLog: AuditLogService,
    private readonly notifications: NotificationsService,
  ) {}

  async provision(
    dto: ProvisionReporterDto,
    adminId: string,
    ipAddress?: string,
  ) {
    const existing = await this.usersRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('A user with this email already exists.');
    }

    // Placeholder credential: the reporter never sees or uses this — they set
    // their real password via the onboarding link (reuses the password-reset flow).
    const placeholderPassword = this.hashService.generateOpaqueToken().token;
    const passwordHash = await this.hashService.hash(placeholderPassword);

    const user = await this.usersRepository.create({
      email: dto.email,
      passwordHash,
      role: Role.NEWS_REPORTER,
      mustChangePassword: true,
      profileData: {
        ...(dto.displayName ? { displayName: dto.displayName } : {}),
        ...(dto.bio ? { bio: dto.bio } : {}),
      },
    });

    const onboardingToken = await this.authService.issuePasswordResetToken(
      user.id,
    );

    await this.auditLog.record({
      actorId: adminId,
      action: 'REPORTER_PROVISIONED',
      entityType: 'User',
      entityId: user.id,
      metadata: { email: dto.email },
      ipAddress,
    });

    await this.notifications.notify(user.id, {
      type: NotificationType.REPORTER_PROVISIONED,
      title: 'Welcome to the newsroom',
      body: 'Your reporter account has been created. Use your onboarding link to set a password and get started.',
    });

    // FR-NOTIF-1's email channel was descoped for this build (Phase 8 approval
    // note) — in-app notification above is the only delivery for now.
    console.log(
      `[dev] Onboarding token for reporter ${dto.email}: ${onboardingToken}`,
    );

    return {
      reporter: toReporterSummary(user),
      // Dev-only convenience until email delivery exists — remove once Phase 8 lands.
      onboardingToken,
    };
  }

  async list(
    query: ListReportersQueryDto,
  ): Promise<PaginatedResult<ReporterSummary>> {
    const { items, total } = await this.usersRepository.findManyByRole(
      Role.NEWS_REPORTER,
      {
        search: query.search,
        isActive: query.isActive,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      },
    );

    return paginate(
      items.map(toReporterSummary),
      total,
      query.page,
      query.limit,
    );
  }

  async getById(id: string): Promise<ReporterSummary> {
    const user = await this.usersRepository.findByIdAndRole(
      id,
      Role.NEWS_REPORTER,
    );
    if (!user) {
      throw new NotFoundException('Reporter not found.');
    }
    return toReporterSummary(user);
  }

  async updateStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    ipAddress?: string,
  ) {
    const user = await this.usersRepository.findByIdAndRole(
      id,
      Role.NEWS_REPORTER,
    );
    if (!user) {
      throw new NotFoundException('Reporter not found.');
    }

    const updated = await this.usersRepository.update(id, { isActive });

    if (!isActive) {
      // Disabling access must take effect immediately, not at next token expiry.
      await this.authService.revokeAllSessions(id);
    }

    await this.auditLog.record({
      actorId: adminId,
      action: isActive ? 'REPORTER_ENABLED' : 'REPORTER_DISABLED',
      entityType: 'User',
      entityId: id,
      ipAddress,
    });

    return toReporterSummary(updated);
  }

  async remove(id: string, adminId: string, ipAddress?: string) {
    const user = await this.usersRepository.findByIdAndRole(
      id,
      Role.NEWS_REPORTER,
    );
    if (!user) {
      throw new NotFoundException('Reporter not found.');
    }

    await this.usersRepository.delete(id);

    await this.auditLog.record({
      actorId: adminId,
      action: 'REPORTER_DELETED',
      entityType: 'User',
      entityId: id,
      metadata: { email: user.email },
      ipAddress,
    });
  }
}

function toReporterSummary(user: User): ReporterSummary {
  return {
    id: user.id,
    email: user.email,
    isActive: user.isActive,
    mustChangePassword: user.mustChangePassword,
    profileData: user.profileData,
    failedLoginAttempts: user.failedLoginAttempts,
    lockedUntil: user.lockedUntil ? user.lockedUntil.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
