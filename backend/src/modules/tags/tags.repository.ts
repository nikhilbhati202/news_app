import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TagsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Creates any tags that don't already exist and returns all matching rows (existing + new). */
  async findOrCreateMany(names: string[]) {
    if (names.length === 0) {
      return [];
    }

    await this.prisma.tag.createMany({
      data: names.map((name) => ({ name })),
      skipDuplicates: true,
    });

    return this.prisma.tag.findMany({ where: { name: { in: names } } });
  }

  findAll() {
    return this.prisma.tag.findMany({ orderBy: { name: 'asc' } });
  }
}
