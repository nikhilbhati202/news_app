import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { SearchMessagesQueryDto } from './dto/search-messages-query.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagingGateway } from './messaging.gateway';
import { MessagingService } from './messaging.service';
export declare class AdminMessagingController {
    private readonly messagingService;
    private readonly gateway;
    constructor(messagingService: MessagingService, gateway: MessagingGateway);
    list(admin: AccessTokenPayload): Promise<{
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
    getMessages(id: string, query: SearchMessagesQueryDto, admin: AccessTokenPayload): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<unknown>>;
    sendMessage(id: string, dto: SendMessageDto, admin: AccessTokenPayload): Promise<{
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
    markRead(id: string, admin: AccessTokenPayload): Promise<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    }>;
}
