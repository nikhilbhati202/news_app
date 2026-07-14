import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { AdvertisementsService } from './advertisements.service';
import { CreateAdvertisementDto } from './dto/create-advertisement.dto';
import { ListAdvertisementsQueryDto } from './dto/list-advertisements-query.dto';
import { UpdateAdvertisementDto } from './dto/update-advertisement.dto';
export declare class AdminAdvertisementsController {
    private readonly advertisementsService;
    constructor(advertisementsService: AdvertisementsService);
    create(dto: CreateAdvertisementDto, admin: AccessTokenPayload): Promise<{
        telemetry: import("generated/prisma/runtime/client").JsonValue;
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
    }>;
    list(query: ListAdvertisementsQueryDto): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<unknown>>;
    getById(id: string): Promise<{
        telemetry: import("generated/prisma/runtime/client").JsonValue;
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
    }>;
    update(id: string, dto: UpdateAdvertisementDto, admin: AccessTokenPayload): Promise<{
        telemetry: import("generated/prisma/runtime/client").JsonValue;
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
    }>;
    remove(id: string, admin: AccessTokenPayload): Promise<{
        message: string;
    }>;
}
