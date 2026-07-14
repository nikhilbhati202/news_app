import { Injectable, Logger } from '@nestjs/common';
import {
  paginate,
  PaginatedResult,
} from '../../common/interfaces/paginated-result.interface';
import { Prisma } from '../../../generated/prisma';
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

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly repository: AuditLogRepository) {}

  async record(input: RecordAuditEventInput): Promise<void> {
    try {
      await this.repository.create({
        actor: input.actorId ? { connect: { id: input.actorId } } : undefined,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
        ipAddress: input.ipAddress,
      });
    } catch (error) {
      // Audit logging must never break the primary request flow.
      this.logger.error(
        `Failed to record audit event "${input.action}"`,
        error as Error,
      );
    }
  }

  async list(query: ListAuditLogsQueryDto): Promise<PaginatedResult<unknown>> {
    const { items, total } = await this.repository.findMany({
      actorId: query.actorId,
      entityType: query.entityType,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return paginate(items, total, query.page, query.limit);
  }
}
