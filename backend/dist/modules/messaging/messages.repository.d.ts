import { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
export declare class MessagesRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: Prisma.MessageCreateInput): Prisma.Prisma__MessageClient<{
        sender: {
            role: import("../../../generated/prisma").$Enums.Role;
            id: string;
            email: string;
            profileData: Prisma.JsonValue;
        };
    } & {
        body: string | null;
        id: string;
        createdAt: Date;
        attachmentUrl: string | null;
        attachmentType: string | null;
        conversationId: string;
        senderId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findMany(conversationId: string, filters: {
        search?: string;
        skip: number;
        take: number;
    }): Promise<{
        items: ({
            sender: {
                role: import("../../../generated/prisma").$Enums.Role;
                id: string;
                email: string;
                profileData: Prisma.JsonValue;
            };
        } & {
            body: string | null;
            id: string;
            createdAt: Date;
            attachmentUrl: string | null;
            attachmentType: string | null;
            conversationId: string;
            senderId: string;
        })[];
        total: number;
    }>;
    findLatestForConversations(conversationIds: string[]): Prisma.PrismaPromise<({
        sender: {
            role: import("../../../generated/prisma").$Enums.Role;
            id: string;
            email: string;
            profileData: Prisma.JsonValue;
        };
    } & {
        body: string | null;
        id: string;
        createdAt: Date;
        attachmentUrl: string | null;
        attachmentType: string | null;
        conversationId: string;
        senderId: string;
    })[]>;
}
