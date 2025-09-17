/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Restaurant } from 'src/restaurants/restaurant.entity';
import { Review } from 'src/restaurants/review.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepo: Repository<Review>,
    @InjectRepository(Restaurant)
    private restaurantsRepo: Repository<Restaurant>,
  ) {}

  // Stats of Review On this day
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reviewsToday = await this.reviewsRepo
      .createQueryBuilder('review')
      .where('review.createdAt >=:today', { today })
      .getCount();

    // Top 5 restaurants in rating
    const topRestaurants = await this.restaurantsRepo
      .createQueryBuilder('restaurant')
      .leftJoin('restaurant.reviews', 'review')
      .select([
        'restaurant.id',
        'restaurant.name',
        'AVG(review.rating) as avgRating',
        'COUNT(review.id) as reviewsVount',
      ])
      .groupBy('restaurant.id')
      .orderBy('avgRating', 'DESC')
      .limit(5)
      .getRawMany();

    // tawze3 el ratings
    const ratingDistribution = await this.reviewsRepo
      .createQueryBuilder('review')
      .select('review.rating, COUNT(*) as count')
      .groupBy('review.rating')
      .orderBy('review.rating')
      .getRawMany();
      return{
        reviewsToday,topRestaurants,ratingDistribution
      }
  }
}
