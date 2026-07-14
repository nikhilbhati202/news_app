import { IsIn, IsOptional } from 'class-validator';
import { AdPlacement } from '../../../../generated/prisma';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ListAdvertisementsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(Object.values(AdPlacement))
  placementType?: AdPlacement;
}
