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
exports.ArticlesRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const prisma_service_1 = require("../../prisma/prisma.service");
const INCLUDE = {
    category: true,
    author: { select: { id: true, email: true, profileData: true } },
    tags: { include: { tag: true } },
};
let ArticlesRepository = class ArticlesRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(data) {
        return this.prisma.article.create({ data, include: INCLUDE });
    }
    update(id, data) {
        return this.prisma.article.update({
            where: { id },
            data,
            include: INCLUDE,
        });
    }
    delete(id) {
        return this.prisma.article.delete({ where: { id } });
    }
    findById(id) {
        return this.prisma.article.findUnique({ where: { id }, include: INCLUDE });
    }
    findBySlug(slug) {
        return this.prisma.article.findUnique({
            where: { slug },
            include: INCLUDE,
        });
    }
    async slugConflicts(candidate, excludeArticleId) {
        const found = await this.prisma.article.findFirst({
            where: {
                slug: candidate,
                ...(excludeArticleId ? { id: { not: excludeArticleId } } : {}),
            },
            select: { id: true },
        });
        return found !== null;
    }
    async findManyForReporter(authorId, filters) {
        const where = {
            authorId,
            ...(filters.status ? { status: filters.status } : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.article.findMany({
                where,
                include: INCLUDE,
                skip: filters.skip,
                take: filters.take,
                orderBy: { updatedAt: 'desc' },
            }),
            this.prisma.article.count({ where }),
        ]);
        return { items, total };
    }
    async findManyForAdmin(filters) {
        const where = {
            ...(filters.status ? { status: filters.status } : {}),
            ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
            ...(filters.authorId ? { authorId: filters.authorId } : {}),
            ...(filters.search
                ? {
                    headline: {
                        contains: filters.search,
                        mode: 'insensitive',
                    },
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.article.findMany({
                where,
                include: INCLUDE,
                skip: filters.skip,
                take: filters.take,
                orderBy: { updatedAt: 'desc' },
            }),
            this.prisma.article.count({ where }),
        ]);
        return { items, total };
    }
    async findManyPublic(filters) {
        const where = {
            status: prisma_1.ArticleStatus.PUBLISHED,
            ...(filters.categorySlug
                ? { category: { slug: filters.categorySlug } }
                : {}),
            ...(filters.tag
                ? { tags: { some: { tag: { name: filters.tag } } } }
                : {}),
            ...(filters.search
                ? {
                    OR: [
                        {
                            headline: {
                                contains: filters.search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            shortDescription: {
                                contains: filters.search,
                                mode: 'insensitive',
                            },
                        },
                    ],
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.article.findMany({
                where,
                include: INCLUDE,
                skip: filters.skip,
                take: filters.take,
                orderBy: { publishDate: 'desc' },
            }),
            this.prisma.article.count({ where }),
        ]);
        return { items, total };
    }
    findRelated(articleId, categoryId, limit) {
        return this.prisma.article.findMany({
            where: {
                status: prisma_1.ArticleStatus.PUBLISHED,
                categoryId,
                id: { not: articleId },
            },
            include: INCLUDE,
            orderBy: { publishDate: 'desc' },
            take: limit,
        });
    }
    async findTrending(limit) {
        return this.prisma.$queryRaw `
      SELECT id FROM articles
      WHERE status = 'PUBLISHED'
      ORDER BY (metrics->>'viewsCount')::int DESC NULLS LAST
      LIMIT ${limit}
    `.then(async (rows) => {
            const ids = rows.map((r) => r.id);
            if (ids.length === 0)
                return [];
            const articles = await this.prisma.article.findMany({
                where: { id: { in: ids } },
                include: INCLUDE,
            });
            return ids
                .map((id) => articles.find((a) => a.id === id))
                .filter((a) => Boolean(a));
        });
    }
    incrementViews(id) {
        return this.prisma.$executeRaw `
      UPDATE articles
      SET metrics = jsonb_set(metrics, '{viewsCount}', to_jsonb(COALESCE((metrics->>'viewsCount')::int, 0) + 1))
      WHERE id = ${id}
    `;
    }
    setTags(articleId, tagIds) {
        return this.prisma.$transaction([
            this.prisma.articleTag.deleteMany({ where: { articleId } }),
            this.prisma.articleTag.createMany({
                data: tagIds.map((tagId) => ({ articleId, tagId })),
                skipDuplicates: true,
            }),
        ]);
    }
};
exports.ArticlesRepository = ArticlesRepository;
exports.ArticlesRepository = ArticlesRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ArticlesRepository);
//# sourceMappingURL=articles.repository.js.map