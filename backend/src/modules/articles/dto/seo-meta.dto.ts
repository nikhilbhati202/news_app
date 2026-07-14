import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

export class SeoMetaDto {
  @IsOptional()
  @IsString()
  @Length(10, 70)
  title?: string;

  // SRS §12.1 example error explicitly requires >= 50 chars when provided.
  @IsOptional()
  @IsString()
  @Length(50, 160)
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  @MaxLength(50, { each: true })
  keywords?: string[];
}
