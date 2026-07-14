import { ArticleStatus } from '../../../../generated/prisma';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class ListAdminArticlesQueryDto extends PaginationQueryDto {
    status?: ArticleStatus;
    categoryId?: string;
    authorId?: string;
    search?: string;
}
