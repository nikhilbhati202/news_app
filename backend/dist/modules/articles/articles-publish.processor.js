"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ArticlesPublishProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArticlesPublishProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const site_revalidation_service_1 = require("../../common/services/site-revalidation.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
const notifications_service_1 = require("../notifications/notifications.service");
const articles_repository_1 = require("./articles.repository");
const articles_queue_service_1 = require("./articles-queue.service");
let ArticlesPublishProcessor = ArticlesPublishProcessor_1 = class ArticlesPublishProcessor extends bullmq_1.WorkerHost {
    articlesRepository;
    auditLog;
    notifications;
    revalidation;
    logger = new common_1.Logger(ArticlesPublishProcessor_1.name);
    constructor(articlesRepository, auditLog, notifications, revalidation) {
        super();
        this.articlesRepository = articlesRepository;
        this.auditLog = auditLog;
        this.notifications = notifications;
        this.revalidation = revalidation;
    }
    async process(job) {
        const { articleId } = job.data;
        const article = await this.articlesRepository.findById(articleId);
        if (!article || article.status !== prisma_1.ArticleStatus.SCHEDULED) {
            return;
        }
        await this.articlesRepository.update(articleId, {
            status: prisma_1.ArticleStatus.PUBLISHED,
        });
        await this.auditLog.record({
            action: 'ARTICLE_AUTO_PUBLISHED',
            entityType: 'Article',
            entityId: articleId,
        });
        await this.notifications.notify(article.authorId, {
            type: prisma_1.NotificationType.ARTICLE_PUBLISHED,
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
};
exports.ArticlesPublishProcessor = ArticlesPublishProcessor;
exports.ArticlesPublishProcessor = ArticlesPublishProcessor = ArticlesPublishProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(articles_queue_service_1.ARTICLES_PUBLISH_QUEUE),
    __metadata("design:paramtypes", [articles_repository_1.ArticlesRepository,
        audit_log_service_1.AuditLogService,
        notifications_service_1.NotificationsService,
        site_revalidation_service_1.SiteRevalidationService])
], ArticlesPublishProcessor);
//# sourceMappingURL=articles-publish.processor.js.map