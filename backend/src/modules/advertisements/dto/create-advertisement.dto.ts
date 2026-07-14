import { IsDateString, IsIn, IsUrl } from 'class-validator';
import { AdPlacement } from '../../../../generated/prisma';

export class CreateAdvertisementDto {
  @IsIn(Object.values(AdPlacement))
  placementType: AdPlacement;

  @IsUrl({ require_tld: false })
  assetUrl: string;

  @IsUrl({ require_tld: false })
  targetRedirectUrl: string;

  @IsDateString()
  scheduleStart: string;

  @IsDateString()
  scheduleEnd: string;
}
