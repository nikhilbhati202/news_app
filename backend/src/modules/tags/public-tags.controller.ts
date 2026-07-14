import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { TagsRepository } from './tags.repository';

@Controller('public/tags')
@Public()
export class PublicTagsController {
  constructor(private readonly tagsRepository: TagsRepository) {}

  @Get()
  list() {
    return this.tagsRepository.findAll();
  }
}
