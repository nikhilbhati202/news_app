import { Queue } from 'bullmq';
export declare const ARTICLES_PUBLISH_QUEUE = "articles-publish";
export declare class ArticlesQueueService {
    private readonly queue;
    constructor(queue: Queue);
    schedulePublish(articleId: string, publishAt: Date): Promise<void>;
    cancelScheduledPublish(articleId: string): Promise<void>;
}
