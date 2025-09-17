/* eslint-disable prettier/prettier */
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { PaginationDto } from '../dto/pagination.dto';

export class RestaurantFilterDto extends PaginationDto {
  @IsOptional()
  @IsString()
  cuisine?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  minRating?: number;
}
