import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { DemoAccountProduct } from '../demo-account.types';

export class CreateDemoAccountDto {
  @IsString()
  @MinLength(2)
  @MaxLength(64)
  projectName!: string;

  @IsOptional()
  @IsEnum(['futures_paper', 'spot_paper'])
  product?: DemoAccountProduct;
}
