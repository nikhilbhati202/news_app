import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { ArticleStatus, NotificationType } from '../../../generated/prisma';
import { SiteRevalidationService } from '../../common/services/site-revalidation.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ArticlesRepository } from './articles.repository';
import { ARTICLES_PUBLISH_QUEUE } from './articles-queue.service';

interface PublishScheduledJobData {
  articleId: string;
}

@Processor(ARTICLES_PUBLISH_QUEUE)
export class ArticlesPublishProcessor extends WorkerHost {
  private readonly logger = new Logger(ArticlesPublishProcessor.name);

  constructor(
    private readonly articlesRepository: ArticlesRepository,
    private readonly auditLog: AuditLogService,
    private readonly notifications: NotificationsService,
    private readonly revalidation: SiteRevalidationService,
  ) {
    super();
  }

  async process(job: Job<PublishScheduledJobData>): Promise<void> {
    const { articleId } = job.data;
    const article = await this.articlesRepository.findById(articleId);

    if (!article || article.status !== ArticleStatus.SCHEDULED) {
      // State changed since scheduling (e.g. rejected/deleted) — nothing to do.
      return;
    }

    await this.articlesRepository.update(articleId, {
      status: ArticleStatus.PUBLISHED,
    });

    await this.auditLog.record({
      action: 'ARTICLE_AUTO_PUBLISHED',
      entityType: 'Article',
      entityId: articleId,
    });

    await this.notifications.notify(article.authorId, {
      type: NotificationType.ARTICLE_PUBLISHED,
      title: 'Your article is live',
      body: `"${article.headline}" has been published.`,
      link: `/reporter/articles/${article.id}`,
    });

    await Promise.all([
      this.revalidation.revalidateTag('public-articles'),
      this.revalidation.revalidateTag(`article:${article.slug}`),
    ]);

    this.logger.log(`Auto-published scheduled article ${articleId}`);
  }
}
