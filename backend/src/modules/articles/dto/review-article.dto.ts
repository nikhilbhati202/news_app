import {
  IsDateString,
  IsIn,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class ReviewArticleDto {
  @IsIn(['APPROVE', 'REJECT'])
  decision: 'APPROVE' | 'REJECT';

  @ValidateIf((dto: ReviewArticleDto) => dto.decision === 'REJECT')
  @IsString()
  @MaxLength(2000)
  feedbackNote?: string;

  /** ISO datetime in the future — omit (or leave in the past) to publish immediately. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsDateString()
  publishAt?: string;
}
