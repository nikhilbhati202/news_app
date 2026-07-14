import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ArticlesService } from './articles.service';
import { ListAdminArticlesQueryDto } from './dto/list-admin-articles-query.dto';
import { PublishArticleDto } from './dto/publish-article.dto';
import { ReviewArticleDto } from './dto/review-article.dto';
export declare class AdminArticlesController {
    private readonly articlesService;
    constructor(articlesService: ArticlesService);
    list(query: ListAdminArticlesQueryDto): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<{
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
    getById(id: string): Promise<{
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
    review(id: string, dto: ReviewArticleDto, admin: AccessTokenPayload): Promise<{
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
    publish(id: string, dto: PublishArticleDto, admin: AccessTokenPayload): Promise<{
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
}
