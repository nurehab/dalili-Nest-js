/* eslint-disable prettier/prettier */
import { IsString, IsOptional, IsBoolean, Length } from 'class-validator';
import { ApiExample } from 'src/decorators/api-example.decorator';

export class CreateRestaurantDto {
  @ApiExample('Good restaurant')
  @IsString()
  @Length(3, 50)
  name: string;

  @ApiExample('In Cairo')
  @IsString()
  @Length(5, 200)
  address: string;

  @IsOptional()
  @IsString()
  @Length(3, 30)
  cuisineType?: string;

  @IsOptional()
  @IsBoolean()
  isVeganFriendly?: boolean;
}
