import { IsIn, IsObject, IsUUID } from 'class-validator';

export class UpsertElementDto {
  @IsUUID()
  id!: string;

  @IsIn(['rect', 'ellipse', 'line', 'pen', 'text'])
  type!: string;

  @IsObject()
  props!: Record<string, unknown>;
}