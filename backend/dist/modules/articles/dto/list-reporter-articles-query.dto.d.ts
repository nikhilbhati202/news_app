import { ArticleStatus } from '../../../../generated/prisma';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class ListReporterArticlesQueryDto extends PaginationQueryDto {
    status?: ArticleStatus;
}
