import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class ListAuditLogsQueryDto extends PaginationQueryDto {
    actorId?: string;
    entityType?: string;
}
