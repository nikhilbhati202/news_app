import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class ListReportersQueryDto extends PaginationQueryDto {
    search?: string;
    isActive?: boolean;
}
