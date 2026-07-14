import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const REPORTER_INCLUDE = {
  reporter: { select: { id: true, email: true, profileData: true } },
} as const;

@Injectable()
export class ConversationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByReporterId(reporterId: string) {
    return this.prisma.conversation.findUnique({
      where: { reporterId },
      include: REPORTER_INCLUDE,
    });
  }

  findById(id: string) {
    return this.prisma.conversation.findUnique({
      where: { id },
      include: REPORTER_INCLUDE,
    });
  }

  create(reporterId: string) {
    return this.prisma.conversation.create({
      data: { reporterId },
      include: REPORTER_INCLUDE,
    });
  }

  touchLastMessageAt(id: string, at: Date) {
    return this.prisma.conversation.update({
      where: { id },
      data: { lastMessageAt: at },
    });
  }

  /** All conversations, most recently active first — the admin inbox list. */
  findAllForAdmin() {
    return this.prisma.conversation.findMany({
      include: REPORTER_INCLUDE,
      orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
    });
  }

  upsertRead(conversationId: string, userId: string, lastReadAt: Date) {
    return this.prisma.conversationRead.upsert({
      where: { conversationId_userId: { conversationId, userId } },
      create: { conversationId, userId, lastReadAt },
      update: { lastReadAt },
    });
  }

  findReadsForConversation(conversationId: string) {
    return this.prisma.conversationRead.findMany({ where: { conversationId } });
  }

  findReadForUser(conversationId: string, userId: string) {
    return this.prisma.conversationRead.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
  }

  /** Unread count per conversation for a given user, keyed by conversation id. */
  async countUnreadForUser(conversationIds: string[], userId: string) {
    if (conversationIds.length === 0) return new Map<string, number>();

    const reads = await this.prisma.conversationRead.findMany({
      where: { conversationId: { in: conversationIds }, userId },
    });
    const lastReadByConversation = new Map(
      reads.map((r) => [r.conversationId, r.lastReadAt]),
    );

    const counts = await Promise.all(
      conversationIds.map(async (conversationId) => {
        const lastReadAt = lastReadByConversation.get(conversationId);
        const count = await this.prisma.message.count({
          where: {
            conversationId,
            senderId: { not: userId },
            ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
          },
        });
        return [conversationId, count] as const;
      }),
    );

    return new Map(counts);
  }
}
