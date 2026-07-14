import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { Role } from '../../../generated/prisma';
import { NotificationsService } from '../notifications/notifications.service';
import { ConversationsRepository } from './conversations.repository';
import { SearchMessagesQueryDto } from './dto/search-messages-query.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagesRepository } from './messages.repository';
export declare class MessagingService {
    private readonly conversations;
    private readonly messages;
    private readonly notifications;
    constructor(conversations: ConversationsRepository, messages: MessagesRepository, notifications: NotificationsService);
    getOrCreateConversationForReporter(reporterId: string): Promise<{
        reporter: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        lastMessageAt: Date | null;
        reporterId: string;
    }>;
    listConversationsForAdmin(adminId: string): Promise<{
        unreadCount: number;
        lastMessage: ({
            sender: {
                role: import("../../../generated/prisma").$Enums.Role;
                id: string;
                email: string;
                profileData: import("generated/prisma/runtime/client").JsonValue;
            };
        } & {
            body: string | null;
            id: string;
            createdAt: Date;
            attachmentUrl: string | null;
            attachmentType: string | null;
            conversationId: string;
            senderId: string;
        }) | null;
        reporter: {
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        lastMessageAt: Date | null;
        reporterId: string;
    }[]>;
    listMessages(conversationId: string, requestingUser: {
        id: string;
        role: Role;
    }, query: SearchMessagesQueryDto): Promise<PaginatedResult<unknown>>;
    sendMessage(conversationId: string, sender: {
        id: string;
        role: Role;
    }, dto: SendMessageDto): Promise<{
        sender: {
            role: import("../../../generated/prisma").$Enums.Role;
            id: string;
            email: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
        };
    } & {
        body: string | null;
        id: string;
        createdAt: Date;
        attachmentUrl: string | null;
        attachmentType: string | null;
        conversationId: string;
        senderId: string;
    }>;
    markRead(conversationId: string, user: {
        id: string;
        role: Role;
    }): Promise<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    }>;
    getConversationOrThrow(conversationId: string, user: {
        id: string;
        role: Role;
    }): Promise<{
        conversation: {
            reporter: {
                id: string;
                email: string;
                profileData: import("generated/prisma/runtime/client").JsonValue;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            lastMessageAt: Date | null;
            reporterId: string;
        };
        reads: {
            userId: string;
            conversationId: string;
            lastReadAt: Date;
        }[];
    }>;
    private assertAccess;
}
