import { ArticleStatus, Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
export declare class ArticlesRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: Prisma.ArticleCreateInput): Prisma.Prisma__ArticleClient<{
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
            profileData: Prisma.JsonValue;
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
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    update(id: string, data: Prisma.ArticleUpdateInput): Prisma.Prisma__ArticleClient<{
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
            profileData: Prisma.JsonValue;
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
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    delete(id: string): Prisma.Prisma__ArticleClient<{
        status: import("../../../generated/prisma").$Enums.ArticleStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        headline: string;
        shortDescription: string;
        contentRich: string;
        featuredImageUrl: string;
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findById(id: string): Prisma.Prisma__ArticleClient<({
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
            profileData: Prisma.JsonValue;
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
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }) | null, null, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findBySlug(slug: string): Prisma.Prisma__ArticleClient<({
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
            profileData: Prisma.JsonValue;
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
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    }) | null, null, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    slugConflicts(candidate: string, excludeArticleId?: string): Promise<boolean>;
    findManyForReporter(authorId: string, filters: {
        status?: ArticleStatus;
        skip: number;
        take: number;
    }): Promise<{
        items: ({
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
                profileData: Prisma.JsonValue;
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
            mediaUrls: Prisma.JsonValue;
            location: string | null;
            publishDate: Date | null;
            seoMeta: Prisma.JsonValue;
            metrics: Prisma.JsonValue;
            feedbackNote: string | null;
            categoryId: string;
            authorId: string;
        })[];
        total: number;
    }>;
    findManyForAdmin(filters: {
        status?: ArticleStatus;
        categoryId?: string;
        authorId?: string;
        search?: string;
        skip: number;
        take: number;
    }): Promise<{
        items: ({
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
                profileData: Prisma.JsonValue;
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
            mediaUrls: Prisma.JsonValue;
            location: string | null;
            publishDate: Date | null;
            seoMeta: Prisma.JsonValue;
            metrics: Prisma.JsonValue;
            feedbackNote: string | null;
            categoryId: string;
            authorId: string;
        })[];
        total: number;
    }>;
    findManyPublic(filters: {
        categorySlug?: string;
        tag?: string;
        search?: string;
        skip: number;
        take: number;
    }): Promise<{
        items: ({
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
                profileData: Prisma.JsonValue;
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
            mediaUrls: Prisma.JsonValue;
            location: string | null;
            publishDate: Date | null;
            seoMeta: Prisma.JsonValue;
            metrics: Prisma.JsonValue;
            feedbackNote: string | null;
            categoryId: string;
            authorId: string;
        })[];
        total: number;
    }>;
    findRelated(articleId: string, categoryId: string, limit: number): Prisma.PrismaPromise<({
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
            profileData: Prisma.JsonValue;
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
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    })[]>;
    findTrending(limit: number): Promise<({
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
            profileData: Prisma.JsonValue;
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
        mediaUrls: Prisma.JsonValue;
        location: string | null;
        publishDate: Date | null;
        seoMeta: Prisma.JsonValue;
        metrics: Prisma.JsonValue;
        feedbackNote: string | null;
        categoryId: string;
        authorId: string;
    })[]>;
    incrementViews(id: string): Prisma.PrismaPromise<number>;
    setTags(articleId: string, tagIds: string[]): Promise<[Prisma.BatchPayload, Prisma.BatchPayload]>;
}
