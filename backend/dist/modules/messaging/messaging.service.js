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
exports.MessagingService = void 0;
const common_1 = require("@nestjs/common");
const paginated_result_interface_1 = require("../../common/interfaces/paginated-result.interface");
const prisma_1 = require("../../../generated/prisma");
const notifications_service_1 = require("../notifications/notifications.service");
const conversations_repository_1 = require("./conversations.repository");
const messages_repository_1 = require("./messages.repository");
let MessagingService = class MessagingService {
    conversations;
    messages;
    notifications;
    constructor(conversations, messages, notifications) {
        this.conversations = conversations;
        this.messages = messages;
        this.notifications = notifications;
    }
    async getOrCreateConversationForReporter(reporterId) {
        const existing = await this.conversations.findByReporterId(reporterId);
        if (existing)
            return existing;
        return this.conversations.create(reporterId);
    }
    async listConversationsForAdmin(adminId) {
        const conversations = await this.conversations.findAllForAdmin();
        const ids = conversations.map((c) => c.id);
        const [unreadCounts, latestMessages] = await Promise.all([
            this.conversations.countUnreadForUser(ids, adminId),
            this.messages.findLatestForConversations(ids),
        ]);
        const latestByConversation = new Map(latestMessages.map((m) => [m.conversationId, m]));
        return conversations.map((conversation) => ({
            ...conversation,
            unreadCount: unreadCounts.get(conversation.id) ?? 0,
            lastMessage: latestByConversation.get(conversation.id) ?? null,
        }));
    }
    async listMessages(conversationId, requestingUser, query) {
        await this.assertAccess(conversationId, requestingUser);
        const { items, total } = await this.messages.findMany(conversationId, {
            search: query.search,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return (0, paginated_result_interface_1.paginate)(items, total, query.page, query.limit);
    }
    async sendMessage(conversationId, sender, dto) {
        const conversation = await this.assertAccess(conversationId, sender);
        const message = await this.messages.create({
            conversation: { connect: { id: conversationId } },
            sender: { connect: { id: sender.id } },
            body: dto.body,
            attachmentUrl: dto.attachmentUrl,
            attachmentType: dto.attachmentType,
        });
        await this.conversations.touchLastMessageAt(conversationId, message.createdAt);
        const preview = dto.body ?? (dto.attachmentType === 'image' ? '📷 Image' : '📎 Attachment');
        const notifyInput = {
            type: prisma_1.NotificationType.CHAT_MESSAGE,
            title: 'New message',
            body: preview,
            link: sender.role === prisma_1.Role.NEWS_REPORTER
                ? '/admin/messages'
                : '/reporter/messages',
        };
        if (sender.role === prisma_1.Role.NEWS_REPORTER) {
            await this.notifications.notifyAllAdmins(notifyInput);
        }
        else {
            await this.notifications.notify(conversation.reporterId, notifyInput);
        }
        return message;
    }
    async markRead(conversationId, user) {
        await this.assertAccess(conversationId, user);
        return this.conversations.upsertRead(conversationId, user.id, new Date());
    }
    async getConversationOrThrow(conversationId, user) {
        const conversation = await this.assertAccess(conversationId, user);
        const reads = await this.conversations.findReadsForConversation(conversationId);
        return { conversation, reads };
    }
    async assertAccess(conversationId, user) {
        const conversation = await this.conversations.findById(conversationId);
        if (!conversation) {
            throw new common_1.NotFoundException('Conversation not found.');
        }
        if (user.role === prisma_1.Role.NEWS_REPORTER &&
            conversation.reporterId !== user.id) {
            throw new common_1.ForbiddenException('You do not have access to this conversation.');
        }
        return conversation;
    }
};
exports.MessagingService = MessagingService;
exports.MessagingService = MessagingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [conversations_repository_1.ConversationsRepository,
        messages_repository_1.MessagesRepository,
        notifications_service_1.NotificationsService])
], MessagingService);
//# sourceMappingURL=messaging.service.js.map