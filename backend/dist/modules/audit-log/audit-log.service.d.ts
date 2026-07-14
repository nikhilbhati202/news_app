import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { AuditLogRepository } from './audit-log.repository';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto';
export interface RecordAuditEventInput {
    actorId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
}
export declare class AuditLogService {
    private readonly repository;
    private readonly logger;
    constructor(repository: AuditLogRepository);
    record(input: RecordAuditEventInput): Promise<void>;
    list(query: ListAuditLogsQueryDto): Promise<PaginatedResult<unknown>>;
}
