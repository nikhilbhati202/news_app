import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SocketAuthService } from '../../common/websockets/socket-auth.service';
import { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { Role } from '../../../generated/prisma';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagingService } from './messaging.service';

const ADMIN_ROOM = 'admins';

function conversationRoom(conversationId: string): string {
  return `conversation:${conversationId}`;
}

interface AuthenticatedSocket extends Socket {
  data: { user: AccessTokenPayload };
}

@WebSocketGateway({
  cors: { origin: process.env.CORS_ORIGIN, credentials: true },
})
export class MessagingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MessagingGateway.name);

  constructor(
    private readonly socketAuth: SocketAuthService,
    private readonly messagingService: MessagingService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const payload = await this.socketAuth.authenticate(client);
      (client as AuthenticatedSocket).data.user = payload;

      if (payload.role === Role.NEWS_REPORTER) {
        const conversation =
          await this.messagingService.getOrCreateConversationForReporter(
            payload.sub,
          );
        await client.join(conversationRoom(conversation.id));
      } else {
        await client.join(ADMIN_ROOM);
      }
    } catch {
      this.logger.warn(
        `Rejected unauthenticated socket connection ${client.id}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Socket disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_conversation')
  async handleJoinConversation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    // Reuses the same access rule as the REST endpoints (reporter: own only).
    await this.messagingService.getConversationOrThrow(data.conversationId, {
      id: user.sub,
      role: user.role,
    });
    await client.join(conversationRoom(data.conversationId));
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string; isTyping: boolean },
  ) {
    client.to(conversationRoom(data.conversationId)).emit('typing', {
      conversationId: data.conversationId,
      userId: client.data.user.sub,
      isTyping: data.isTyping,
    });
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string } & SendMessageDto,
  ) {
    const user = client.data.user;
    const message = await this.messagingService.sendMessage(
      data.conversationId,
      { id: user.sub, role: user.role },
      { body: data.body, attachmentUrl: data.attachmentUrl, attachmentType: data.attachmentType },
    );
    this.broadcastNewMessage(data.conversationId, message);
    return message;
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    const read = await this.messagingService.markRead(data.conversationId, {
      id: user.sub,
      role: user.role,
    });
    this.broadcastReadReceipt(data.conversationId, user.sub, read.lastReadAt);
    return read;
  }

  /** Called by REST controllers after persisting a message, to fan it out live. */
  broadcastNewMessage(conversationId: string, message: unknown) {
    this.server
      .to(conversationRoom(conversationId))
      .emit('new_message', message);
    this.server
      .to(ADMIN_ROOM)
      .emit('conversation_updated', { conversationId, message });
  }

  broadcastReadReceipt(
    conversationId: string,
    userId: string,
    lastReadAt: Date,
  ) {
    this.server
      .to(conversationRoom(conversationId))
      .emit('read_receipt', { conversationId, userId, lastReadAt });
  }
}
