import { IsDateString, ValidateIf } from 'class-validator';

export class PublishArticleDto {
  /** ISO datetime in the future — omit to publish immediately. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsDateString()
  publishAt?: string;
}
