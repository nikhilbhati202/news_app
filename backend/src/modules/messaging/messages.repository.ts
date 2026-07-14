import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';

const SENDER_INCLUDE = {
  sender: { select: { id: true, email: true, role: true, profileData: true } },
} as const;

@Injectable()
export class MessagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.MessageCreateInput) {
    return this.prisma.message.create({ data, include: SENDER_INCLUDE });
  }

  async findMany(
    conversationId: string,
    filters: { search?: string; skip: number; take: number },
  ) {
    const where: Prisma.MessageWhereInput = {
      conversationId,
      ...(filters.search
        ? { body: { contains: filters.search, mode: 'insensitive' as const } }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        include: SENDER_INCLUDE,
        skip: filters.skip,
        take: filters.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.message.count({ where }),
    ]);

    return { items: items.reverse(), total };
  }

  findLatestForConversations(conversationIds: string[]) {
    return this.prisma.message.findMany({
      where: { conversationId: { in: conversationIds } },
      include: SENDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
      distinct: ['conversationId'],
    });
  }
}
