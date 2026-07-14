import { IsIn } from 'class-validator';
import { AdPlacement } from '../../../../generated/prisma';

export class PlacementQueryDto {
  @IsIn(Object.values(AdPlacement))
  placement: AdPlacement;
}
