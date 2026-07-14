import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  paginate,
  PaginatedResult,
} from '../../common/interfaces/paginated-result.interface';
import { NotificationType, Role } from '../../../generated/prisma';
import { NotificationsService } from '../notifications/notifications.service';
import { ConversationsRepository } from './conversations.repository';
import { SearchMessagesQueryDto } from './dto/search-messages-query.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagesRepository } from './messages.repository';

@Injectable()
export class MessagingService {
  constructor(
    private readonly conversations: ConversationsRepository,
    private readonly messages: MessagesRepository,
    private readonly notifications: NotificationsService,
  ) {}

  async getOrCreateConversationForReporter(reporterId: string) {
    const existing = await this.conversations.findByReporterId(reporterId);
    if (existing) return existing;
    return this.conversations.create(reporterId);
  }

  async listConversationsForAdmin(adminId: string) {
    const conversations = await this.conversations.findAllForAdmin();
    const ids = conversations.map((c) => c.id);

    const [unreadCounts, latestMessages] = await Promise.all([
      this.conversations.countUnreadForUser(ids, adminId),
      this.messages.findLatestForConversations(ids),
    ]);
    const latestByConversation = new Map(
      latestMessages.map((m) => [m.conversationId, m]),
    );

    return conversations.map((conversation) => ({
      ...conversation,
      unreadCount: unreadCounts.get(conversation.id) ?? 0,
      lastMessage: latestByConversation.get(conversation.id) ?? null,
    }));
  }

  async listMessages(
    conversationId: string,
    requestingUser: { id: string; role: Role },
    query: SearchMessagesQueryDto,
  ): Promise<PaginatedResult<unknown>> {
    await this.assertAccess(conversationId, requestingUser);

    const { items, total } = await this.messages.findMany(conversationId, {
      search: query.search,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return paginate(items, total, query.page, query.limit);
  }

  async sendMessage(
    conversationId: string,
    sender: { id: string; role: Role },
    dto: SendMessageDto,
  ) {
    const conversation = await this.assertAccess(conversationId, sender);

    const message = await this.messages.create({
      conversation: { connect: { id: conversationId } },
      sender: { connect: { id: sender.id } },
      body: dto.body,
      attachmentUrl: dto.attachmentUrl,
      attachmentType: dto.attachmentType,
    });

    await this.conversations.touchLastMessageAt(
      conversationId,
      message.createdAt,
    );

    const preview = dto.body ?? (dto.attachmentType === 'image' ? '📷 Image' : '📎 Attachment');
    const notifyInput = {
      type: NotificationType.CHAT_MESSAGE,
      title: 'New message',
      body: preview,
      link:
        sender.role === Role.NEWS_REPORTER
          ? '/admin/messages'
          : '/reporter/messages',
    };
    if (sender.role === Role.NEWS_REPORTER) {
      await this.notifications.notifyAllAdmins(notifyInput);
    } else {
      await this.notifications.notify(conversation.reporterId, notifyInput);
    }

    return message;
  }

  async markRead(conversationId: string, user: { id: string; role: Role }) {
    await this.assertAccess(conversationId, user);
    return this.conversations.upsertRead(conversationId, user.id, new Date());
  }

  async getConversationOrThrow(
    conversationId: string,
    user: { id: string; role: Role },
  ) {
    const conversation = await this.assertAccess(conversationId, user);
    const reads =
      await this.conversations.findReadsForConversation(conversationId);
    return { conversation, reads };
  }

  private async assertAccess(
    conversationId: string,
    user: { id: string; role: Role },
  ) {
    const conversation = await this.conversations.findById(conversationId);
    if (!conversation) {
      throw new NotFoundException('Conversation not found.');
    }
    if (
      user.role === Role.NEWS_REPORTER &&
      conversation.reporterId !== user.id
    ) {
      throw new ForbiddenException(
        'You do not have access to this conversation.',
      );
    }
    return conversation;
  }
}
