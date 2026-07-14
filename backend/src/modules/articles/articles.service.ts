import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ArticleStatus, NotificationType } from '../../../generated/prisma';
import {
  paginate,
  PaginatedResult,
} from '../../common/interfaces/paginated-result.interface';
import { calculateReadingTimeMinutes } from '../../common/utils/reading-time';
import { sanitizeArticleHtml } from '../../common/utils/sanitize-article-html';
import { sanitizeTagNames } from '../../common/utils/sanitize-tag';
import { slugify } from '../../common/utils/slugify';
import { generateUniqueSlug } from '../../common/utils/unique-slug';
import { SiteRevalidationService } from '../../common/services/site-revalidation.service';
import { AuditLogService } from '../audit-log/audit-log.service';
import { CategoriesRepository } from '../categories/categories.repository';
import { NotificationsService } from '../notifications/notifications.service';
import { TagsRepository } from '../tags/tags.repository';
import { ArticlesQueueService } from './articles-queue.service';
import { ArticlesRepository } from './articles.repository';
import { CreateArticleDto } from './dto/create-article.dto';
import { ListAdminArticlesQueryDto } from './dto/list-admin-articles-query.dto';
import { ListPublicArticlesQueryDto } from './dto/list-public-articles-query.dto';
import { ListReporterArticlesQueryDto } from './dto/list-reporter-articles-query.dto';
import { ReviewArticleDto } from './dto/review-article.dto';
import { SeoMetaDto } from './dto/seo-meta.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

const EDITABLE_STATUSES: ArticleStatus[] = [
  ArticleStatus.DRAFT,
  ArticleStatus.REJECTED,
];

@Injectable()
export class ArticlesService {
  constructor(
    private readonly articlesRepository: ArticlesRepository,
    private readonly categoriesRepository: CategoriesRepository,
    private readonly tagsRepository: TagsRepository,
    private readonly auditLog: AuditLogService,
    private readonly queue: ArticlesQueueService,
    private readonly notifications: NotificationsService,
    private readonly revalidation: SiteRevalidationService,
  ) {}

  async create(dto: CreateArticleDto, authorId: string) {
    const category = await this.categoriesRepository.findById(dto.categoryId);
    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    const contentRich = sanitizeArticleHtml(dto.contentRich);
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
        readingTime: calculateReadingTimeMinutes(contentRich),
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

  async update(id: string, dto: UpdateArticleDto, userId: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found.');
    }
    if (article.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own articles.');
    }
    if (!EDITABLE_STATUSES.includes(article.status)) {
      throw new ConflictException(
        'Only draft or rejected articles can be edited.',
      );
    }

    const contentRich = dto.contentRich
      ? sanitizeArticleHtml(dto.contentRich)
      : undefined;
    const slug =
      dto.headline && dto.headline !== article.headline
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
            seoMeta: buildSeoMeta(
              dto.seoMeta,
              dto.headline ?? article.headline,
              dto.shortDescription ?? article.shortDescription,
            ),
          }
        : {}),
      ...(contentRich
        ? {
            metrics: {
              ...(article.metrics as Record<string, unknown>),
              readingTime: calculateReadingTimeMinutes(contentRich),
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

  async submit(id: string, userId: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found.');
    }
    if (article.authorId !== userId) {
      throw new ForbiddenException('You can only submit your own articles.');
    }
    if (!EDITABLE_STATUSES.includes(article.status)) {
      throw new ConflictException(
        'Only draft or rejected articles can be submitted for review.',
      );
    }

    const updated = await this.articlesRepository.update(id, {
      status: ArticleStatus.PENDING_APPROVAL,
      feedbackNote: null,
    });

    await this.auditLog.record({
      actorId: userId,
      action: 'ARTICLE_SUBMITTED',
      entityType: 'Article',
      entityId: id,
    });

    await this.notifications.notifyAllAdmins({
      type: NotificationType.ARTICLE_SUBMITTED,
      title: 'New article awaiting review',
      body: `"${article.headline}" was submitted for review.`,
      link: `/admin/articles/${id}`,
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found.');
    }
    if (article.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own articles.');
    }
    if (article.status !== ArticleStatus.DRAFT) {
      throw new ConflictException('Only draft articles can be deleted.');
    }

    await this.articlesRepository.delete(id);
    await this.auditLog.record({
      actorId: userId,
      action: 'ARTICLE_DELETED',
      entityType: 'Article',
      entityId: id,
    });
  }

  async review(id: string, dto: ReviewArticleDto, adminId: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found.');
    }
    if (article.status !== ArticleStatus.PENDING_APPROVAL) {
      throw new ConflictException(
        'Only articles pending approval can be reviewed.',
      );
    }

    if (dto.decision === 'REJECT') {
      const updated = await this.articlesRepository.update(id, {
        status: ArticleStatus.REJECTED,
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
        type: NotificationType.ARTICLE_REJECTED,
        title: 'Article needs changes',
        body: dto.feedbackNote
          ? `"${article.headline}" was sent back: ${dto.feedbackNote}`
          : `"${article.headline}" was sent back for revisions.`,
        link: `/reporter/articles/${id}/edit`,
      });
      return updated;
    }

    await this.articlesRepository.update(id, {
      status: ArticleStatus.APPROVED,
      feedbackNote: null,
    });
    await this.auditLog.record({
      actorId: adminId,
      action: 'ARTICLE_APPROVED',
      entityType: 'Article',
      entityId: id,
    });

    // Per SRS §14.2: approving with no publishAt (or one in the past)
    // publishes immediately; a future publishAt schedules it instead.
    // publish() handles both branches itself.
    return this.publish(id, adminId, dto.publishAt);
  }

  async publish(id: string, adminId: string, publishAt?: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found.');
    }
    const publishableStatuses: ArticleStatus[] = [
      ArticleStatus.APPROVED,
      ArticleStatus.SCHEDULED,
    ];
    if (!publishableStatuses.includes(article.status)) {
      throw new ConflictException(
        'Only approved or scheduled articles can be published.',
      );
    }

    const category = await this.categoriesRepository.findById(
      article.categoryId,
    );
    if (!category?.isEnabled) {
      // BR-2: an article's category must be active for it to go live.
      throw new ConflictException(
        "Cannot publish: the article's category is disabled.",
      );
    }

    const targetDate = publishAt ? new Date(publishAt) : new Date();
    const isFuture = targetDate.getTime() > Date.now();

    if (isFuture) {
      const updated = await this.articlesRepository.update(id, {
        status: ArticleStatus.SCHEDULED,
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
      status: ArticleStatus.PUBLISHED,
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
      type: NotificationType.ARTICLE_PUBLISHED,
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

  async getByIdForOwner(id: string, userId: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article || article.authorId !== userId) {
      throw new NotFoundException('Article not found.');
    }
    return article;
  }

  async getByIdForAdmin(id: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found.');
    }
    return article;
  }

  listForReporter(authorId: string, query: ListReporterArticlesQueryDto) {
    return this.paginatedResult(
      this.articlesRepository.findManyForReporter(authorId, {
        status: query.status,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      query,
    );
  }

  listForAdmin(query: ListAdminArticlesQueryDto) {
    return this.paginatedResult(
      this.articlesRepository.findManyForAdmin({
        status: query.status,
        categoryId: query.categoryId,
        authorId: query.authorId,
        search: query.search,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      query,
    );
  }

  listPublic(query: ListPublicArticlesQueryDto) {
    return this.paginatedResult(
      this.articlesRepository.findManyPublic({
        categorySlug: query.category,
        tag: query.tag,
        search: query.search,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      query,
    );
  }

  // Deliberately has no side effect (no view-count increment) — the public
  // article page is ISR-cached, so this only actually runs on cache miss/
  // revalidation, not once per real visitor. View counting is a separate,
  // always-dynamic call the client fires once per page load (see recordView).
  async getPublicBySlug(slug: string) {
    const article = await this.articlesRepository.findBySlug(slug);
    if (!article || article.status !== ArticleStatus.PUBLISHED) {
      throw new NotFoundException('Article not found.');
    }

    const related = await this.articlesRepository.findRelated(
      article.id,
      article.categoryId,
      4,
    );

    return { article, related };
  }

  async recordView(slug: string): Promise<void> {
    const article = await this.articlesRepository.findBySlug(slug);
    if (!article || article.status !== ArticleStatus.PUBLISHED) {
      throw new NotFoundException('Article not found.');
    }
    await this.articlesRepository.incrementViews(article.id);
  }

  getTrending(limit = 10) {
    return this.articlesRepository.findTrending(limit);
  }

  private async generateSlugFor(
    headline: string,
    excludeArticleId?: string,
  ): Promise<string> {
    const base = slugify(headline);
    return generateUniqueSlug(base, (candidate) =>
      this.articlesRepository.slugConflicts(candidate, excludeArticleId),
    );
  }

  private async resolveTagIds(rawTags: string[]): Promise<string[]> {
    const sanitized = sanitizeTagNames(rawTags);
    if (sanitized.length === 0) return [];
    const tags = await this.tagsRepository.findOrCreateMany(sanitized);
    return tags.map((t) => t.id);
  }

  private async paginatedResult<T>(
    promise: Promise<{ items: T[]; total: number }>,
    query: { page: number; limit: number },
  ): Promise<PaginatedResult<T>> {
    const { items, total } = await promise;
    return paginate(items, total, query.page, query.limit);
  }
}

function buildSeoMeta(
  dto: SeoMetaDto | undefined,
  headline: string,
  shortDescription: string,
) {
  const title = dto?.title ?? headline.slice(0, 70);
  const description =
    dto?.description ?? buildDefaultDescription(shortDescription);
  const keywords = dto?.keywords ?? [];
  return { title, description, keywords };
}

function buildDefaultDescription(shortDescription: string): string {
  if (shortDescription.length >= 50) {
    return shortDescription.slice(0, 160);
  }
  // Pad short descriptions so the auto-generated default still satisfies the
  // >= 50 char SEO minimum (SRS §12.1) without requiring reporter input.
  return shortDescription.padEnd(50, '.').slice(0, 160);
}
