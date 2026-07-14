import { IsBoolean } from 'class-validator';

export class UpdateReporterStatusDto {
  @IsBoolean()
  isActive: boolean;
}
