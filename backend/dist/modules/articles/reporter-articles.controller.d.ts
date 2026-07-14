import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { ListReporterArticlesQueryDto } from './dto/list-reporter-articles-query.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
export declare class ReporterArticlesController {
    private readonly articlesService;
    constructor(articlesService: ArticlesService);
    create(dto: CreateArticleDto, user: AccessTokenPayload): Promise<{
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
        status: import("generated/prisma").$Enums.ArticleStatus;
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
    list(query: ListReporterArticlesQueryDto, user: AccessTokenPayload): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<{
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
        status: import("generated/prisma").$Enums.ArticleStatus;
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
    getById(id: string, user: AccessTokenPayload): Promise<{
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
        status: import("generated/prisma").$Enums.ArticleStatus;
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
    update(id: string, dto: UpdateArticleDto, user: AccessTokenPayload): Promise<{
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
        status: import("generated/prisma").$Enums.ArticleStatus;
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
    submit(id: string, user: AccessTokenPayload): Promise<{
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
        status: import("generated/prisma").$Enums.ArticleStatus;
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
    remove(id: string, user: AccessTokenPayload): Promise<{
        message: string;
    }>;
}
