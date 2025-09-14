/* eslint-disable prettier/prettier */
export class CreateRestaurantDto {
  name: string;
  address: string;
  cuisineType: string; 
  isVeganFriendly?: boolean; 
}
