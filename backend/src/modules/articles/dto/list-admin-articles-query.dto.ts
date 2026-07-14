import { IsIn, IsOptional, IsString } from 'class-validator';
import { ArticleStatus } from '../../../../generated/prisma';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ListAdminArticlesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(Object.values(ArticleStatus))
  status?: ArticleStatus;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  authorId?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
