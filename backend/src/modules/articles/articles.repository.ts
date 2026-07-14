import { Injectable } from '@nestjs/common';
import { ArticleStatus, Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';

const INCLUDE = {
  category: true,
  author: { select: { id: true, email: true, profileData: true } },
  tags: { include: { tag: true } },
} satisfies Prisma.ArticleInclude;

@Injectable()
export class ArticlesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.ArticleCreateInput) {
    return this.prisma.article.create({ data, include: INCLUDE });
  }

  update(id: string, data: Prisma.ArticleUpdateInput) {
    return this.prisma.article.update({
      where: { id },
      data,
      include: INCLUDE,
    });
  }

  delete(id: string) {
    return this.prisma.article.delete({ where: { id } });
  }

  findById(id: string) {
    return this.prisma.article.findUnique({ where: { id }, include: INCLUDE });
  }

  findBySlug(slug: string) {
    return this.prisma.article.findUnique({
      where: { slug },
      include: INCLUDE,
    });
  }

  async slugConflicts(
    candidate: string,
    excludeArticleId?: string,
  ): Promise<boolean> {
    const found = await this.prisma.article.findFirst({
      where: {
        slug: candidate,
        ...(excludeArticleId ? { id: { not: excludeArticleId } } : {}),
      },
      select: { id: true },
    });
    return found !== null;
  }

  async findManyForReporter(
    authorId: string,
    filters: { status?: ArticleStatus; skip: number; take: number },
  ) {
    const where: Prisma.ArticleWhereInput = {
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

  async findManyForAdmin(filters: {
    status?: ArticleStatus;
    categoryId?: string;
    authorId?: string;
    search?: string;
    skip: number;
    take: number;
  }) {
    const where: Prisma.ArticleWhereInput = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.authorId ? { authorId: filters.authorId } : {}),
      ...(filters.search
        ? {
            headline: {
              contains: filters.search,
              mode: 'insensitive' as const,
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

  async findManyPublic(filters: {
    categorySlug?: string;
    tag?: string;
    search?: string;
    skip: number;
    take: number;
  }) {
    const where: Prisma.ArticleWhereInput = {
      status: ArticleStatus.PUBLISHED,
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
                  mode: 'insensitive' as const,
                },
              },
              {
                shortDescription: {
                  contains: filters.search,
                  mode: 'insensitive' as const,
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

  findRelated(articleId: string, categoryId: string, limit: number) {
    return this.prisma.article.findMany({
      where: {
        status: ArticleStatus.PUBLISHED,
        categoryId,
        id: { not: articleId },
      },
      include: INCLUDE,
      orderBy: { publishDate: 'desc' },
      take: limit,
    });
  }

  async findTrending(limit: number) {
    return this.prisma.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM articles
      WHERE status = 'PUBLISHED'
      ORDER BY (metrics->>'viewsCount')::int DESC NULLS LAST
      LIMIT ${limit}
    `.then(async (rows) => {
      const ids = rows.map((r) => r.id);
      if (ids.length === 0) return [];
      const articles = await this.prisma.article.findMany({
        where: { id: { in: ids } },
        include: INCLUDE,
      });
      // Preserve the view-count ranking order from the raw query.
      return ids
        .map((id) => articles.find((a) => a.id === id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a));
    });
  }

  incrementViews(id: string) {
    return this.prisma.$executeRaw`
      UPDATE articles
      SET metrics = jsonb_set(metrics, '{viewsCount}', to_jsonb(COALESCE((metrics->>'viewsCount')::int, 0) + 1))
      WHERE id = ${id}
    `;
  }

  setTags(articleId: string, tagIds: string[]) {
    return this.prisma.$transaction([
      this.prisma.articleTag.deleteMany({ where: { articleId } }),
      this.prisma.articleTag.createMany({
        data: tagIds.map((tagId) => ({ articleId, tagId })),
        skipDuplicates: true,
      }),
    ]);
  }
}
