import {
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class SendMessageDto {
  @ValidateIf((dto: SendMessageDto) => !dto.attachmentUrl)
  @IsString()
  @MaxLength(4000)
  body?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  attachmentUrl?: string;

  @ValidateIf((dto: SendMessageDto) => Boolean(dto.attachmentUrl))
  @IsIn(['image', 'file'])
  attachmentType?: 'image' | 'file';
}
