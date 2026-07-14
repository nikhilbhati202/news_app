import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { CategoriesModule } from '../categories/categories.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { TagsModule } from '../tags/tags.module';
import { QueueModule } from '../../queue/queue.module';
import { AdminArticlesController } from './admin-articles.controller';
import { ArticlesPublishProcessor } from './articles-publish.processor';
import {
  ARTICLES_PUBLISH_QUEUE,
  ArticlesQueueService,
} from './articles-queue.service';
import { ArticlesRepository } from './articles.repository';
import { ArticlesService } from './articles.service';
import { PublicArticlesController } from './public-articles.controller';
import { ReporterArticlesController } from './reporter-articles.controller';

@Module({
  imports: [
    CommonModule,
    AuditLogModule,
    CategoriesModule,
    NotificationsModule,
    TagsModule,
    QueueModule,
    BullModule.registerQueue({ name: ARTICLES_PUBLISH_QUEUE }),
  ],
  controllers: [
    ReporterArticlesController,
    AdminArticlesController,
    PublicArticlesController,
  ],
  providers: [
    ArticlesRepository,
    ArticlesService,
    ArticlesQueueService,
    ArticlesPublishProcessor,
  ],
})
export class ArticlesModule {}
