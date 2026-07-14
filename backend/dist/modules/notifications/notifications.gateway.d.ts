import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SocketAuthService } from '../../common/websockets/socket-auth.service';
import { Notification } from '../../../generated/prisma';
export declare class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly socketAuth;
    server: Server;
    private readonly logger;
    constructor(socketAuth: SocketAuthService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    notifyUser(userId: string, notification: Notification): void;
}
