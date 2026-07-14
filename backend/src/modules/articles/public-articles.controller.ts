import { Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { ArticlesService } from './articles.service';
import { ListPublicArticlesQueryDto } from './dto/list-public-articles-query.dto';

@Controller('public/articles')
@Public()
export class PublicArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  list(@Query() query: ListPublicArticlesQueryDto) {
    return this.articlesService.listPublic(query);
  }

  @Get('trending')
  trending() {
    return this.articlesService.getTrending();
  }

  @Get(':slug')
  getBySlug(@Param('slug') slug: string) {
    return this.articlesService.getPublicBySlug(slug);
  }

  // Decoupled from getBySlug so the article page itself stays ISR-cacheable —
  // the client fires this once per real page load to record an accurate view.
  @Patch(':slug/view')
  async recordView(@Param('slug') slug: string) {
    await this.articlesService.recordView(slug);
    return { recorded: true };
  }
}
