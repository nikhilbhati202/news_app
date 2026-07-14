import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ListNotificationsQueryDto } from './dto/list-notifications-query.dto';
import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    list(query: ListNotificationsQueryDto, user: AccessTokenPayload): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<unknown>>;
    unreadCount(user: AccessTokenPayload): Promise<{
        count: number;
    }>;
    markRead(id: string, user: AccessTokenPayload): import("generated/prisma").Prisma.PrismaPromise<import("generated/prisma").Prisma.BatchPayload>;
    markAllRead(user: AccessTokenPayload): import("generated/prisma").Prisma.PrismaPromise<import("generated/prisma").Prisma.BatchPayload>;
}
