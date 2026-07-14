import { PrismaService } from '../../../prisma/prisma.service';
export declare class RefreshTokenRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(input: {
        userId: string;
        tokenHash: string;
        rememberMe: boolean;
        expiresAt: Date;
        userAgent?: string;
        ipAddress?: string;
    }): import("generated/prisma").Prisma.Prisma__RefreshTokenClient<{
        id: string;
        ipAddress: string | null;
        createdAt: Date;
        tokenHash: string;
        rememberMe: boolean;
        userAgent: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
        userId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    findValidByHash(tokenHash: string): import("generated/prisma").Prisma.Prisma__RefreshTokenClient<({
        user: {
            role: import("generated/prisma").$Enums.Role;
            id: string;
            createdAt: Date;
            email: string;
            passwordHash: string;
            profileData: import("generated/prisma/runtime/client").JsonValue;
            isActive: boolean;
            mustChangePassword: boolean;
            failedLoginAttempts: number;
            lockedUntil: Date | null;
            mfaEnabled: boolean;
            mfaSecret: string | null;
            updatedAt: Date;
        };
    } & {
        id: string;
        ipAddress: string | null;
        createdAt: Date;
        tokenHash: string;
        rememberMe: boolean;
        userAgent: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
        userId: string;
    }) | null, null, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    revokeById(id: string): import("generated/prisma").Prisma.Prisma__RefreshTokenClient<{
        id: string;
        ipAddress: string | null;
        createdAt: Date;
        tokenHash: string;
        rememberMe: boolean;
        userAgent: string | null;
        expiresAt: Date;
        revokedAt: Date | null;
        userId: string;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    revokeAllForUser(userId: string): import("generated/prisma").Prisma.PrismaPromise<import("generated/prisma").Prisma.BatchPayload>;
    countActiveForUser(userId: string): import("generated/prisma").Prisma.PrismaPromise<number>;
}
