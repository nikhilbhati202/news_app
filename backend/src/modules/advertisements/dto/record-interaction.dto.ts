import { IsIn } from 'class-validator';

export class RecordInteractionDto {
  @IsIn(['impression', 'click'])
  type: 'impression' | 'click';
}
