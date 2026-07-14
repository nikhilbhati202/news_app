import { PrismaService } from '../../prisma/prisma.service';
export declare class ConversationsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findByReporterId(reporterId: string): import("generated/prisma").Prisma.Prisma__ConversationClient<({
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
    }) | null, null, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    findById(id: string): import("generated/prisma").Prisma.Prisma__ConversationClient<({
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
    }) | null, null, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    create(reporterId: string): import("generated/prisma").Prisma.Prisma__ConversationClient<{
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
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    touchLastMessageAt(id: string, at: Date): import("generated/prisma").Prisma.Prisma__ConversationClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        lastMessageAt: Date | null;
        reporterId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    findAllForAdmin(): import("generated/prisma").Prisma.PrismaPromise<({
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
    })[]>;
    upsertRead(conversationId: string, userId: string, lastReadAt: Date): import("generated/prisma").Prisma.Prisma__ConversationReadClient<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    findReadsForConversation(conversationId: string): import("generated/prisma").Prisma.PrismaPromise<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    }[]>;
    findReadForUser(conversationId: string, userId: string): import("generated/prisma").Prisma.Prisma__ConversationReadClient<{
        userId: string;
        conversationId: string;
        lastReadAt: Date;
    } | null, null, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    countUnreadForUser(conversationIds: string[], userId: string): Promise<Map<string, number>>;
}
