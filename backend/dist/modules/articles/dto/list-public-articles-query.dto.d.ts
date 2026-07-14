import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class ListPublicArticlesQueryDto extends PaginationQueryDto {
    category?: string;
    tag?: string;
    search?: string;
}
