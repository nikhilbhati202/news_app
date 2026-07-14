import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateAdvertisementDto } from './create-advertisement.dto';

export class UpdateAdvertisementDto extends PartialType(
  CreateAdvertisementDto,
) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
