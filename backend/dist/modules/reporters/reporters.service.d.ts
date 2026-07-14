import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { HashService } from '../../common/services/hash.service';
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
export declare class ReportersService {
    private readonly usersRepository;
    private readonly hashService;
    private readonly authService;
    private readonly auditLog;
    private readonly notifications;
    constructor(usersRepository: UsersRepository, hashService: HashService, authService: AuthService, auditLog: AuditLogService, notifications: NotificationsService);
    provision(dto: ProvisionReporterDto, adminId: string, ipAddress?: string): Promise<{
        reporter: ReporterSummary;
        onboardingToken: string;
    }>;
    list(query: ListReportersQueryDto): Promise<PaginatedResult<ReporterSummary>>;
    getById(id: string): Promise<ReporterSummary>;
    updateStatus(id: string, isActive: boolean, adminId: string, ipAddress?: string): Promise<ReporterSummary>;
    remove(id: string, adminId: string, ipAddress?: string): Promise<void>;
}
