import { NotificationType, Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
export interface CreateNotificationInput {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    link?: string;
}
export declare class NotificationsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(input: CreateNotificationInput): Prisma.Prisma__NotificationClient<{
        body: string;
        link: string | null;
        type: import("../../../generated/prisma").$Enums.NotificationType;
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        isRead: boolean;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findManyForUser(userId: string, filters: {
        unreadOnly?: boolean;
        skip: number;
        take: number;
    }): Promise<{
        items: {
            body: string;
            link: string | null;
            type: import("../../../generated/prisma").$Enums.NotificationType;
            id: string;
            createdAt: Date;
            userId: string;
            title: string;
            isRead: boolean;
        }[];
        total: number;
    }>;
    countUnread(userId: string): Prisma.PrismaPromise<number>;
    markRead(id: string, userId: string): Prisma.PrismaPromise<Prisma.BatchPayload>;
    markAllRead(userId: string): Prisma.PrismaPromise<Prisma.BatchPayload>;
}
