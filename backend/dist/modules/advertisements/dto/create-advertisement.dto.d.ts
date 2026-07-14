import { AdPlacement } from '../../../../generated/prisma';
export declare class CreateAdvertisementDto {
    placementType: AdPlacement;
    assetUrl: string;
    targetRedirectUrl: string;
    scheduleStart: string;
    scheduleEnd: string;
}
