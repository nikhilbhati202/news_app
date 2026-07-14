import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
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
import { UpdateArticleDto } from './dto/update-article.dto';
export declare class ArticlesService {
    private readonly articlesRepository;
    private readonly categoriesRepository;
    private readonly tagsRepository;
    private readonly auditLog;
    private readonly queue;
    private readonly notifications;
    private readonly revalidation;
    constructor(articlesRepository: ArticlesRepository, categoriesRepository: CategoriesRepository, tagsRepository: TagsRepository, auditLog: AuditLogService, queue: ArticlesQueueService, notifications: NotificationsService, revalidation: SiteRevalidationService);
    create(dto: CreateArticleDto, authorId: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    update(id: string, dto: UpdateArticleDto, userId: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    submit(id: string, userId: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    remove(id: string, userId: string): Promise<void>;
    review(id: string, dto: ReviewArticleDto, adminId: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    publish(id: string, adminId: string, publishAt?: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    getByIdForOwner(id: string, userId: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    getByIdForAdmin(id: string): Promise<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>;
    listForReporter(authorId: string, query: ListReporterArticlesQueryDto): Promise<PaginatedResult<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>>;
    listForAdmin(query: ListAdminArticlesQueryDto): Promise<PaginatedResult<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>>;
    listPublic(query: ListPublicArticlesQueryDto): Promise<PaginatedResult<{
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }>>;
    getPublicBySlug(slug: string): Promise<{
        article: {
            category: {
                name: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                isEnabled: boolean;
            };
            tags: ({
                tag: {
                    name: string;
                    id: string;
                };
            } & {
                articleId: string;
                tagId: string;
            })[];
            author: {
                id: string;
                email: string;
                profileData: import("generated/prisma/runtime/client").JsonValue;
            };
        } & {
            status: import("../../../generated/prisma").$Enums.ArticleStatus;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            headline: string;
            shortDescription: string;
            contentRich: string;
            featuredImageUrl: string;
            mediaUrls: import("generated/prisma/runtime/client").JsonValue;
            location: string | null;
            publishDate: Date | null;
            seoMeta: import("generated/prisma/runtime/client").JsonValue;
            metrics: import("generated/prisma/runtime/client").JsonValue;
            feedbackNote: string | null;
            categoryId: string;
            authorId: string;
        };
        related: ({
            category: {
                name: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                isEnabled: boolean;
            };
            tags: ({
                tag: {
                    name: string;
                    id: string;
                };
            } & {
                articleId: string;
                tagId: string;
            })[];
            author: {
                id: string;
                email: string;
                profileData: import("generated/prisma/runtime/client").JsonValue;
            };
        } & {
            status: import("../../../generated/prisma").$Enums.ArticleStatus;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            headline: string;
            shortDescription: string;
            contentRich: string;
            featuredImageUrl: string;
            mediaUrls: import("generated/prisma/runtime/client").JsonValue;
            location: string | null;
            publishDate: Date | null;
            seoMeta: import("generated/prisma/runtime/client").JsonValue;
            metrics: import("generated/prisma/runtime/client").JsonValue;
            feedbackNote: string | null;
            categoryId: string;
            authorId: string;
        })[];
    }>;
    recordView(slug: string): Promise<void>;
    getTrending(limit?: number): Promise<({
        category: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            isEnabled: boolean;
        };
        tags: ({
            tag: {
                name: string;
                id: string;
            };
        } & {
            articleId: string;
            tagId: string;
        })[];
        author: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: import("generated/prisma/runtime/client").JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: import("generated/prisma/runtime/client").JsonValue;
        metrics: import("generated/prisma/runtime/client").JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    })[]>;
    private generateSlugFor;
    private resolveTagIds;
    private paginatedResult;
}
