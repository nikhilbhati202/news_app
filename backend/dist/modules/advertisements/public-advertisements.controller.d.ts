import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AdvertisementsService } from './advertisements.service';
import { PlacementQueryDto } from './dto/placement-query.dto';
import { RecordInteractionDto } from './dto/record-interaction.dto';
export declare class PublicAdvertisementsController {
    private readonly advertisementsService;
    private readonly config;
    constructor(advertisementsService: AdvertisementsService, config: ConfigService);
    getEligible(query: PlacementQueryDto, req: Request, res: Response): Promise<{
        telemetry: import("generated/prisma/runtime/client").JsonValue;
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        placementType: import("generated/prisma").$Enums.AdPlacement;
        assetUrl: string;
        targetRedirectUrl: string;
        scheduleStart: Date;
        scheduleEnd: Date;
        expiryNotifiedAt: Date | null;
    }[]>;
    recordInteraction(id: string, dto: RecordInteractionDto): Promise<void>;
    private resolveVisitorId;
}
