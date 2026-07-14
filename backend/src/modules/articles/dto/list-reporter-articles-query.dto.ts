import { IsIn, IsOptional } from 'class-validator';
import { ArticleStatus } from '../../../../generated/prisma';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ListReporterArticlesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(Object.values(ArticleStatus))
  status?: ArticleStatus;
}
