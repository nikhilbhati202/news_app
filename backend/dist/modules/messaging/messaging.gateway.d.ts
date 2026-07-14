import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SocketAuthService } from '../../common/websockets/socket-auth.service';
import { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagingService } from './messaging.service';
interface AuthenticatedSocket extends Socket {
    data: {
        user: AccessTokenPayload;
    };
}
export declare class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly socketAuth;
    private readonly messagingService;
    server: Server;
    private readonly logger;
    constructor(socketAuth: SocketAuthService, messagingService: MessagingService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleJoinConversation(client: AuthenticatedSocket, data: {
        conversationId: string;
    }): Promise<void>;
    handleTyping(client: AuthenticatedSocket, data: {
        conversationId: string;
        isTyping: boolean;
    }): void;
    handleSendMessage(client: AuthenticatedSocket, data: {
        conversationId: string;
    } & SendMessageDto): Promise<{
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
    handleMarkRead(client: AuthenticatedSocket, data: {
        conversationId: string;
    }): Promise<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    }>;
    broadcastNewMessage(conversationId: string, message: unknown): void;
    broadcastReadReceipt(conversationId: string, userId: string, lastReadAt: Date): void;
}
export {};
