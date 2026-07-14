import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SocketAuthService } from '../../common/websockets/socket-auth.service';
import { Notification } from '../../../generated/prisma';

function userRoom(userId: string): string {
  return `user:${userId}`;
}

@WebSocketGateway({
  cors: { origin: process.env.CORS_ORIGIN, credentials: true },
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  constructor(private readonly socketAuth: SocketAuthService) {}

  async handleConnection(client: Socket) {
    try {
      const payload = await this.socketAuth.authenticate(client);
      await client.join(userRoom(payload.sub));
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

  notifyUser(userId: string, notification: Notification) {
    this.server.to(userRoom(userId)).emit('notification', notification);
  }
}
