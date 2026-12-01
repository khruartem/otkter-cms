import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class InsertIntoOrderDto {
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  position!: number;
}
