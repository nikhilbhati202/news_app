import { AdPlacement } from '../../../../generated/prisma';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
export declare class ListAdvertisementsQueryDto extends PaginationQueryDto {
    placementType?: AdPlacement;
}
