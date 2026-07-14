import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { ListReporterArticlesQueryDto } from './dto/list-reporter-articles-query.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@Controller('reporter/articles')
export class ReporterArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post()
  create(
    @Body() dto: CreateArticleDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    return this.articlesService.create(dto, user.sub);
  }

  @Get()
  list(
    @Query() query: ListReporterArticlesQueryDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    return this.articlesService.listForReporter(user.sub, query);
  }

  @Get(':id')
  getById(@Param('id') id: string, @CurrentUser() user: AccessTokenPayload) {
    return this.articlesService.getByIdForOwner(id, user.sub);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateArticleDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    return this.articlesService.update(id, dto, user.sub);
  }

  @Post(':id/submit')
  submit(@Param('id') id: string, @CurrentUser() user: AccessTokenPayload) {
    return this.articlesService.submit(id, user.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    await this.articlesService.remove(id, user.sub);
    return { message: 'Article deleted.' };
  }
}
