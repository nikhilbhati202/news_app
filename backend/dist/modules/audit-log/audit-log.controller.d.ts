import { AuditLogService } from './audit-log.service';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto';
export declare class AuditLogController {
    private readonly auditLogService;
    constructor(auditLogService: AuditLogService);
    list(query: ListAuditLogsQueryDto): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<unknown>>;
}
