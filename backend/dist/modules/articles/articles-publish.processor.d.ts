import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { SiteRevalidationService } from '../../common/services/site-revalidation.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ArticlesRepository } from './articles.repository';
interface PublishScheduledJobData {
    articleId: string;
}
export declare class ArticlesPublishProcessor extends WorkerHost {
    private readonly articlesRepository;
    private readonly auditLog;
    private readonly notifications;
    private readonly revalidation;
    private readonly logger;
    constructor(articlesRepository: ArticlesRepository, auditLog: AuditLogService, notifications: NotificationsService, revalidation: SiteRevalidationService);
    process(job: Job<PublishScheduledJobData>): Promise<void>;
}
export {};
