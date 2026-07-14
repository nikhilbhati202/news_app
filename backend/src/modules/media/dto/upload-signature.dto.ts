import { IsIn } from 'class-validator';
import type { UploadResourceType } from '../media.service';

export class UploadSignatureDto {
  @IsIn(['image', 'video', 'raw'])
  resourceType: UploadResourceType;
}
