import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { NotificationType } from '../../../generated/prisma';
import { UsersRepository } from '../users/users.repository';
import { ListNotificationsQueryDto } from './dto/list-notifications-query.dto';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsRepository } from './notifications.repository';
export interface NotifyInput {
    type: NotificationType;
    title: string;
    body: string;
    link?: string;
}
export declare class NotificationsService {
    private readonly notifications;
    private readonly usersRepository;
    private readonly gateway;
    constructor(notifications: NotificationsRepository, usersRepository: UsersRepository, gateway: NotificationsGateway);
    notify(userId: string, input: NotifyInput): Promise<{
        body: string;
        link: string | null;
        type: import("../../../generated/prisma").$Enums.NotificationType;
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        isRead: boolean;
    }>;
    notifyMany(userIds: string[], input: NotifyInput): Promise<{
        body: string;
        link: string | null;
        type: import("../../../generated/prisma").$Enums.NotificationType;
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        isRead: boolean;
    }[]>;
    notifyAllAdmins(input: NotifyInput): Promise<{
        body: string;
        link: string | null;
        type: import("../../../generated/prisma").$Enums.NotificationType;
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        isRead: boolean;
    }[]>;
    listForUser(userId: string, query: ListNotificationsQueryDto): Promise<PaginatedResult<unknown>>;
    unreadCount(userId: string): import("../../../generated/prisma").Prisma.PrismaPromise<number>;
    markRead(id: string, userId: string): import("../../../generated/prisma").Prisma.PrismaPromise<import("../../../generated/prisma").Prisma.BatchPayload>;
    markAllRead(userId: string): import("../../../generated/prisma").Prisma.PrismaPromise<import("../../../generated/prisma").Prisma.BatchPayload>;
}
