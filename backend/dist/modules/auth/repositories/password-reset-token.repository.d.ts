import { PrismaService } from '../../../prisma/prisma.service';
export declare class PasswordResetTokenRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(input: {
        userId: string;
        tokenHash: string;
        expiresAt: Date;
    }): import("generated/prisma").Prisma.Prisma__PasswordResetTokenClient<{
        id: string;
        createdAt: Date;
        tokenHash: string;
        expiresAt: Date;
        userId: string;
        usedAt: Date | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    findValidByHash(tokenHash: string): import("generated/prisma").Prisma.Prisma__PasswordResetTokenClient<({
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
        createdAt: Date;
        tokenHash: string;
        expiresAt: Date;
        userId: string;
        usedAt: Date | null;
    }) | null, null, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
    markUsed(id: string): import("generated/prisma").Prisma.Prisma__PasswordResetTokenClient<{
        id: string;
        createdAt: Date;
        tokenHash: string;
        expiresAt: Date;
        userId: string;
        usedAt: Date | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, import("generated/prisma").Prisma.PrismaClientOptions>;
}
