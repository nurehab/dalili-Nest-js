import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';
import { Restaurant } from './restaurant.entity';
import { Review } from './review.entity';
import { ReviewsModule } from './review.module';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurant, Review]), ReviewsModule],
  controllers: [RestaurantsController],
  providers: [RestaurantsService],
})
export class RestaurantsModule {}
