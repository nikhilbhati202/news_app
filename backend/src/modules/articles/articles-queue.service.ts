import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

export const ARTICLES_PUBLISH_QUEUE = 'articles-publish';

@Injectable()
export class ArticlesQueueService {
  constructor(
    @InjectQueue(ARTICLES_PUBLISH_QUEUE) private readonly queue: Queue,
  ) {}

  async schedulePublish(articleId: string, publishAt: Date) {
    // Re-scheduling: drop any prior delayed job for this article first.
    await this.cancelScheduledPublish(articleId);

    const delay = Math.max(0, publishAt.getTime() - Date.now());
    await this.queue.add(
      'publish-scheduled',
      { articleId },
      { jobId: articleId, delay, removeOnComplete: true, removeOnFail: true },
    );
  }

  async cancelScheduledPublish(articleId: string) {
    const existing = await this.queue.getJob(articleId);
    if (existing) {
      await existing.remove();
    }
  }
}
