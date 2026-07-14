import { ArticlesService } from './articles.service';
import { ListPublicArticlesQueryDto } from './dto/list-public-articles-query.dto';
export declare class PublicArticlesController {
    private readonly articlesService;
    constructor(articlesService: ArticlesService);
    list(query: ListPublicArticlesQueryDto): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<{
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
    trending(): Promise<({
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
    })[]>;
    getBySlug(slug: string): Promise<{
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
        })[];
    }>;
    recordView(slug: string): Promise<{
        recorded: boolean;
    }>;
}
