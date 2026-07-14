import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { SearchMessagesQueryDto } from './dto/search-messages-query.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagingGateway } from './messaging.gateway';
import { MessagingService } from './messaging.service';
export declare class ReporterMessagingController {
    private readonly messagingService;
    private readonly gateway;
    constructor(messagingService: MessagingService, gateway: MessagingGateway);
    getConversation(user: AccessTokenPayload): Promise<{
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
    getMessages(query: SearchMessagesQueryDto, user: AccessTokenPayload): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<unknown>>;
    sendMessage(dto: SendMessageDto, user: AccessTokenPayload): Promise<{
        sender: {
            role: import("generated/prisma").$Enums.Role;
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
    markRead(user: AccessTokenPayload): Promise<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    }>;
}
