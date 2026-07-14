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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArticlesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const paginated_result_interface_1 = require("../../common/interfaces/paginated-result.interface");
const reading_time_1 = require("../../common/utils/reading-time");
const sanitize_article_html_1 = require("../../common/utils/sanitize-article-html");
const sanitize_tag_1 = require("../../common/utils/sanitize-tag");
const slugify_1 = require("../../common/utils/slugify");
const unique_slug_1 = require("../../common/utils/unique-slug");
const site_revalidation_service_1 = require("../../common/services/site-revalidation.service");
const audit_log_service_1 = require("../audit-log/audit-log.service");
const categories_repository_1 = require("../categories/categories.repository");
const notifications_service_1 = require("../notifications/notifications.service");
const tags_repository_1 = require("../tags/tags.repository");
const articles_queue_service_1 = require("./articles-queue.service");
const articles_repository_1 = require("./articles.repository");
const EDITABLE_STATUSES = [
    prisma_1.ArticleStatus.DRAFT,
    prisma_1.ArticleStatus.REJECTED,
];
let ArticlesService = class ArticlesService {
    articlesRepository;
    categoriesRepository;
    tagsRepository;
    auditLog;
    queue;
    notifications;
    revalidation;
    constructor(articlesRepository, categoriesRepository, tagsRepository, auditLog, queue, notifications, revalidation) {
        this.articlesRepository = articlesRepository;
        this.categoriesRepository = categoriesRepository;
        this.tagsRepository = tagsRepository;
        this.auditLog = auditLog;
        this.queue = queue;
        this.notifications = notifications;
        this.revalidation = revalidation;
    }
    async create(dto, authorId) {
        const category = await this.categoriesRepository.findById(dto.categoryId);
        if (!category) {
            throw new common_1.NotFoundException('Category not found.');
        }
        const contentRich = (0, sanitize_article_html_1.sanitizeArticleHtml)(dto.contentRich);
        const slug = await this.generateSlugFor(dto.headline);
        const tagIds = await this.resolveTagIds(dto.tags ?? []);
        const article = await this.articlesRepository.create({
            slug,
            headline: dto.headline,
            shortDescription: dto.shortDescription,
            contentRich,
            featuredImageUrl: dto.featuredImageUrl,
            mediaUrls: dto.mediaUrls ?? [],
            location: dto.location,
            category: { connect: { id: dto.categoryId } },
            author: { connect: { id: authorId } },
            seoMeta: buildSeoMeta(dto.seoMeta, dto.headline, dto.shortDescription),
            metrics: {
                viewsCount: 0,
                readingTime: (0, reading_time_1.calculateReadingTimeMinutes)(contentRich),
            },
            tags: {
                create: tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
            },
        });
        await this.auditLog.record({
            actorId: authorId,
            action: 'ARTICLE_CREATED',
            entityType: 'Article',
            entityId: article.id,
        });
        return article;
    }
    async update(id, dto, userId) {
        const article = await this.articlesRepository.findById(id);
        if (!article) {
            throw new common_1.NotFoundException('Article not found.');
        }
        if (article.authorId !== userId) {
            throw new common_1.ForbiddenException('You can only edit your own articles.');
        }
        if (!EDITABLE_STATUSES.includes(article.status)) {
            throw new common_1.ConflictException('Only draft or rejected articles can be edited.');
        }
        const contentRich = dto.contentRich
            ? (0, sanitize_article_html_1.sanitizeArticleHtml)(dto.contentRich)
            : undefined;
        const slug = dto.headline && dto.headline !== article.headline
            ? await this.generateSlugFor(dto.headline, id)
            : undefined;
        const tagIds = dto.tags ? await this.resolveTagIds(dto.tags) : undefined;
        if (tagIds) {
            await this.articlesRepository.setTags(id, tagIds);
        }
        const updated = await this.articlesRepository.update(id, {
            ...(slug ? { slug } : {}),
            ...(dto.headline ? { headline: dto.headline } : {}),
            ...(dto.shortDescription
                ? { shortDescription: dto.shortDescription }
                : {}),
            ...(contentRich ? { contentRich } : {}),
            ...(dto.featuredImageUrl
                ? { featuredImageUrl: dto.featuredImageUrl }
                : {}),
            ...(dto.mediaUrls ? { mediaUrls: dto.mediaUrls } : {}),
            ...(dto.location !== undefined ? { location: dto.location } : {}),
            ...(dto.categoryId
                ? { category: { connect: { id: dto.categoryId } } }
                : {}),
            ...(dto.seoMeta
                ? {
                    seoMeta: buildSeoMeta(dto.seoMeta, dto.headline ?? article.headline, dto.shortDescription ?? article.shortDescription),
                }
                : {}),
            ...(contentRich
                ? {
                    metrics: {
                        ...article.metrics,
                        readingTime: (0, reading_time_1.calculateReadingTimeMinutes)(contentRich),
                    },
                }
                : {}),
        });
        await this.auditLog.record({
            actorId: userId,
            action: 'ARTICLE_UPDATED',
            entityType: 'Article',
            entityId: id,
        });
        return updated;
    }
    async submit(id, userId) {
        const article = await this.articlesRepository.findById(id);
        if (!article) {
            throw new common_1.NotFoundException('Article not found.');
        }
        if (article.authorId !== userId) {
            throw new common_1.ForbiddenException('You can only submit your own articles.');
        }
        if (!EDITABLE_STATUSES.includes(article.status)) {
            throw new common_1.ConflictException('Only draft or rejected articles can be submitted for review.');
        }
        const updated = await this.articlesRepository.update(id, {
            status: prisma_1.ArticleStatus.PENDING_APPROVAL,
            feedbackNote: null,
        });
        await this.auditLog.record({
            actorId: userId,
            action: 'ARTICLE_SUBMITTED',
            entityType: 'Article',
            entityId: id,
        });
        await this.notifications.notifyAllAdmins({
            type: prisma_1.NotificationType.ARTICLE_SUBMITTED,
            title: 'New article awaiting review',
            body: `"${article.headline}" was submitted for review.`,
            link: `/admin/articles/${id}`,
        });
        return updated;
    }
    async remove(id, userId) {
        const article = await this.articlesRepository.findById(id);
        if (!article) {
            throw new common_1.NotFoundException('Article not found.');
        }
        if (article.authorId !== userId) {
            throw new common_1.ForbiddenException('You can only delete your own articles.');
        }
        if (article.status !== prisma_1.ArticleStatus.DRAFT) {
            throw new common_1.ConflictException('Only draft articles can be deleted.');
        }
        await this.articlesRepository.delete(id);
        await this.auditLog.record({
            actorId: userId,
            action: 'ARTICLE_DELETED',
            entityType: 'Article',
            entityId: id,
        });
    }
    async review(id, dto, adminId) {
        const article = await this.articlesRepository.findById(id);
        if (!article) {
            throw new common_1.NotFoundException('Article not found.');
        }
        if (article.status !== prisma_1.ArticleStatus.PENDING_APPROVAL) {
            throw new common_1.ConflictException('Only articles pending approval can be reviewed.');
        }
        if (dto.decision === 'REJECT') {
            const updated = await this.articlesRepository.update(id, {
                status: prisma_1.ArticleStatus.REJECTED,
                feedbackNote: dto.feedbackNote,
            });
            await this.auditLog.record({
                actorId: adminId,
                action: 'ARTICLE_REJECTED',
                entityType: 'Article',
                entityId: id,
                metadata: { feedbackNote: dto.feedbackNote },
            });
            await this.notifications.notify(article.authorId, {
                type: prisma_1.NotificationType.ARTICLE_REJECTED,
                title: 'Article needs changes',
                body: dto.feedbackNote
                    ? `"${article.headline}" was sent back: ${dto.feedbackNote}`
                    : `"${article.headline}" was sent back for revisions.`,
                link: `/reporter/articles/${id}/edit`,
            });
            return updated;
        }
        await this.articlesRepository.update(id, {
            status: prisma_1.ArticleStatus.APPROVED,
            feedbackNote: null,
        });
        await this.auditLog.record({
            actorId: adminId,
            action: 'ARTICLE_APPROVED',
            entityType: 'Article',
            entityId: id,
        });
        return this.publish(id, adminId, dto.publishAt);
    }
    async publish(id, adminId, publishAt) {
        const article = await this.articlesRepository.findById(id);
        if (!article) {
            throw new common_1.NotFoundException('Article not found.');
        }
        const publishableStatuses = [
            prisma_1.ArticleStatus.APPROVED,
            prisma_1.ArticleStatus.SCHEDULED,
        ];
        if (!publishableStatuses.includes(article.status)) {
            throw new common_1.ConflictException('Only approved or scheduled articles can be published.');
        }
        const category = await this.categoriesRepository.findById(article.categoryId);
        if (!category?.isEnabled) {
            throw new common_1.ConflictException("Cannot publish: the article's category is disabled.");
        }
        const targetDate = publishAt ? new Date(publishAt) : new Date();
        const isFuture = targetDate.getTime() > Date.now();
        if (isFuture) {
            const updated = await this.articlesRepository.update(id, {
                status: prisma_1.ArticleStatus.SCHEDULED,
                publishDate: targetDate,
                feedbackNote: null,
            });
            await this.queue.schedulePublish(id, targetDate);
            await this.auditLog.record({
                actorId: adminId,
                action: 'ARTICLE_SCHEDULED',
                entityType: 'Article',
                entityId: id,
                metadata: { publishDate: targetDate.toISOString() },
            });
            return updated;
        }
        await this.queue.cancelScheduledPublish(id);
        const updated = await this.articlesRepository.update(id, {
            status: prisma_1.ArticleStatus.PUBLISHED,
            publishDate: targetDate,
            feedbackNote: null,
        });
        await this.auditLog.record({
            actorId: adminId,
            action: 'ARTICLE_PUBLISHED',
            entityType: 'Article',
            entityId: id,
        });
        await this.notifications.notify(article.authorId, {
            type: prisma_1.NotificationType.ARTICLE_PUBLISHED,
            title: 'Your article is live',
            body: `"${article.headline}" has been published.`,
            link: `/reporter/articles/${id}`,
        });
        await Promise.all([
            this.revalidation.revalidateTag('public-articles'),
            this.revalidation.revalidateTag(`article:${article.slug}`),
        ]);
        return updated;
    }
    async getByIdForOwner(id, userId) {
        const article = await this.articlesRepository.findById(id);
        if (!article || article.authorId !== userId) {
            throw new common_1.NotFoundException('Article not found.');
        }
        return article;
    }
    async getByIdForAdmin(id) {
        const article = await this.articlesRepository.findById(id);
        if (!article) {
            throw new common_1.NotFoundException('Article not found.');
        }
        return article;
    }
    listForReporter(authorId, query) {
        return this.paginatedResult(this.articlesRepository.findManyForReporter(authorId, {
            status: query.status,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        }), query);
    }
    listForAdmin(query) {
        return this.paginatedResult(this.articlesRepository.findManyForAdmin({
            status: query.status,
            categoryId: query.categoryId,
            authorId: query.authorId,
            search: query.search,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        }), query);
    }
    listPublic(query) {
        return this.paginatedResult(this.articlesRepository.findManyPublic({
            categorySlug: query.category,
            tag: query.tag,
            search: query.search,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        }), query);
    }
    async getPublicBySlug(slug) {
        const article = await this.articlesRepository.findBySlug(slug);
        if (!article || article.status !== prisma_1.ArticleStatus.PUBLISHED) {
            throw new common_1.NotFoundException('Article not found.');
        }
        const related = await this.articlesRepository.findRelated(article.id, article.categoryId, 4);
        return { article, related };
    }
    async recordView(slug) {
        const article = await this.articlesRepository.findBySlug(slug);
        if (!article || article.status !== prisma_1.ArticleStatus.PUBLISHED) {
            throw new common_1.NotFoundException('Article not found.');
        }
        await this.articlesRepository.incrementViews(article.id);
    }
    getTrending(limit = 10) {
        return this.articlesRepository.findTrending(limit);
    }
    async generateSlugFor(headline, excludeArticleId) {
        const base = (0, slugify_1.slugify)(headline);
        return (0, unique_slug_1.generateUniqueSlug)(base, (candidate) => this.articlesRepository.slugConflicts(candidate, excludeArticleId));
    }
    async resolveTagIds(rawTags) {
        const sanitized = (0, sanitize_tag_1.sanitizeTagNames)(rawTags);
        if (sanitized.length === 0)
            return [];
        const tags = await this.tagsRepository.findOrCreateMany(sanitized);
        return tags.map((t) => t.id);
    }
    async paginatedResult(promise, query) {
        const { items, total } = await promise;
        return (0, paginated_result_interface_1.paginate)(items, total, query.page, query.limit);
    }
};
exports.ArticlesService = ArticlesService;
exports.ArticlesService = ArticlesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [articles_repository_1.ArticlesRepository,
        categories_repository_1.CategoriesRepository,
        tags_repository_1.TagsRepository,
        audit_log_service_1.AuditLogService,
        articles_queue_service_1.ArticlesQueueService,
        notifications_service_1.NotificationsService,
        site_revalidation_service_1.SiteRevalidationService])
], ArticlesService);
function buildSeoMeta(dto, headline, shortDescription) {
    const title = dto?.title ?? headline.slice(0, 70);
    const description = dto?.description ?? buildDefaultDescription(shortDescription);
    const keywords = dto?.keywords ?? [];
    return { title, description, keywords };
}
function buildDefaultDescription(shortDescription) {
    if (shortDescription.length >= 50) {
        return shortDescription.slice(0, 160);
    }
    return shortDescription.padEnd(50, '.').slice(0, 160);
}
//# sourceMappingURL=articles.service.js.map