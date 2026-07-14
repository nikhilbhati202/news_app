import { AdPlacement, Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
export declare class AdvertisementsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: Prisma.AdvertisementCreateInput): Prisma.Prisma__AdvertisementClient<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    update(id: string, data: Prisma.AdvertisementUpdateInput): Prisma.Prisma__AdvertisementClient<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    delete(id: string): Prisma.Prisma__AdvertisementClient<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findById(id: string): Prisma.Prisma__AdvertisementClient<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    } | null, null, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findManyForAdmin(filters: {
        placementType?: AdPlacement;
        skip: number;
        take: number;
    }): Promise<{
        items: {
            telemetry: Prisma.JsonValue;
            id: string;
            createdAt: Date;
            isActive: boolean;
            updatedAt: Date;
            placementType: import("../../../generated/prisma").$Enums.AdPlacement;
            assetUrl: string;
            targetRedirectUrl: string;
            scheduleStart: Date;
            scheduleEnd: Date;
            expiryNotifiedAt: Date | null;
        }[];
        total: number;
    }>;
    findEligible(placementType: AdPlacement, now: Date, limit: number): Prisma.PrismaPromise<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }[]>;
    findExpiringSoonUnnotified(windowEnd: Date): Prisma.PrismaPromise<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }[]>;
    markExpiryNotified(id: string, at: Date): Prisma.Prisma__AdvertisementClient<{
        telemetry: Prisma.JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("../../../generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    incrementTelemetry(id: string, field: 'impressions' | 'clicks'): Prisma.PrismaPromise<number>;
}
