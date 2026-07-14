import { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
export declare class AuditLogRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: Prisma.AuditLogCreateInput): Prisma.Prisma__AuditLogClient<{
        id: string;
        action: string;
        entityType: string;
        entityId: string | null;
        metadata: Prisma.JsonValue;
        ipAddress: string | null;
        createdAt: Date;
        actorId: string | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findMany(filters: {
        actorId?: string;
        entityType?: string;
        skip: number;
        take: number;
    }): Promise<{
        items: ({
            actor: {
                role: import("../../../generated/prisma").$Enums.Role;
                id: string;
                email: string;
            } | null;
        } & {
            id: string;
            action: string;
            entityType: string;
            entityId: string | null;
            metadata: Prisma.JsonValue;
            ipAddress: string | null;
            createdAt: Date;
            actorId: string | null;
        })[];
        total: number;
    }>;
}
