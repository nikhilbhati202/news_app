import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(onlyEnabled: boolean) {
    return this.prisma.category.findMany({
      where: onlyEnabled ? { isEnabled: true } : undefined,
      orderBy: { name: 'asc' },
    });
  }

  findById(id: string) {
    return this.prisma.category.findUnique({ where: { id } });
  }

  findByName(name: string) {
    return this.prisma.category.findUnique({ where: { name } });
  }

  findBySlug(slug: string) {
    return this.prisma.category.findUnique({ where: { slug } });
  }

  findBySlugPrefix(slugBase: string) {
    return this.prisma.category.findMany({
      where: { slug: { startsWith: slugBase } },
      select: { slug: true },
    });
  }

  create(data: Prisma.CategoryCreateInput) {
    return this.prisma.category.create({ data });
  }

  update(id: string, data: Prisma.CategoryUpdateInput) {
    return this.prisma.category.update({ where: { id }, data });
  }
}
