import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '../../../generated/prisma';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ArticlesService } from './articles.service';
import { ListAdminArticlesQueryDto } from './dto/list-admin-articles-query.dto';
import { PublishArticleDto } from './dto/publish-article.dto';
import { ReviewArticleDto } from './dto/review-article.dto';

@Controller('admin/articles')
@Roles(Role.SUPER_ADMIN)
export class AdminArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  list(@Query() query: ListAdminArticlesQueryDto) {
    return this.articlesService.listForAdmin(query);
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.articlesService.getByIdForAdmin(id);
  }

  @Patch(':id/review')
  review(
    @Param('id') id: string,
    @Body() dto: ReviewArticleDto,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    return this.articlesService.review(id, dto, admin.sub);
  }

  @Post(':id/publish')
  publish(
    @Param('id') id: string,
    @Body() dto: PublishArticleDto,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    return this.articlesService.publish(id, admin.sub, dto.publishAt);
  }
}
