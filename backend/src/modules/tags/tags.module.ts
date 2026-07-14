import { Module } from '@nestjs/common';
import { PublicTagsController } from './public-tags.controller';
import { TagsRepository } from './tags.repository';

@Module({
  controllers: [PublicTagsController],
  providers: [TagsRepository],
  exports: [TagsRepository],
})
export class TagsModule {}
