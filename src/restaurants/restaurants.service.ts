/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Restaurant } from './restaurant.entity';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { Review } from './review.entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ReviewsGateway } from './reviews.gateway';
import { filter } from 'rxjs';

@Injectable()
export class RestaurantsService {
  constructor(
    private reviewsGateway: ReviewsGateway,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private dataSource: DataSource,
    @InjectRepository(Restaurant)
    private restaurantsRepository: Repository<Restaurant>,

    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
  ) {}

  async create(createRestaurantDto: CreateRestaurantDto): Promise<Restaurant> {
    // create data through dto
    const newRestaurant =
      this.restaurantsRepository.create(createRestaurantDto);
    // save data in db
    const savedRestaurant =
      await this.restaurantsRepository.save(newRestaurant);

    // update to CACHE
    await this.cacheManager.del('all_restaurants');

    return savedRestaurant;
  }

  async findAll(): Promise<Restaurant[]> {
    // 1] bent2kd el awel sawa2 feeh data f el cache wla la
    const cacheRestaurants =
      await this.cacheManager.get<Restaurant[]>('all_restaurants');
    if (cacheRestaurants) {
      return cacheRestaurants;
    }
    // lw mafessh f el cache negebha mn el db
    const restaurants = await this.restaurantsRepository.find({
      relations: ['reviews'],
    }); // relations nafs fekrt el populate
    // no7ot el db ely gebnaha mn el db f el cache
    await this.cacheManager.set('all_restaurants', restaurants);
    return restaurants;
  }

  async findOne(id: number): Promise<Restaurant> {
    const restaurant = await this.restaurantsRepository.findOne({
      where: { id },
      relations: ['reviews'],
    });
    if (!restaurant) {
      throw new NotFoundException(`Not found: ${id}`);
    }
    return restaurant;
  }

  async addReview(
    restaurantId: number,
    reviewData: Partial<Review>,
    userId: number,
  ): Promise<Review> {
    // Fisrt: Find Resutraunt Id ely hwa hayb2a (Lama yet3mlo override f el create) el forign key f el child bs
    const restaurant = await this.restaurantsRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant ${restaurantId} not found`);
    }
    // Second : add New Review For Restaurant from el id
    const newReview = this.reviewsRepository.create({
      ...reviewData,
      restaurant,
      userId,
    });

    return await this.reviewsRepository.save(newReview);
  }

  // Get Reviews
  async getRestaurantReviews(restaurantId: number): Promise<Review[]> {
    const reviews = await this.reviewsRepository.find({
      where: { restaurant: { id: restaurantId } },
      relations: ['restaurant'],
    });

    return reviews;
  }

  // Get Specific Review
  async getRestaurantreview(
    reviewId: number,
    restaurantId: number,
  ): Promise<Review> {
    const review = await this.reviewsRepository.findOne({
      where: {
        id: reviewId,
        restaurant: { id: restaurantId },
      },
      relations: ['restaurant'],
    });
    if (!review) {
      throw new NotFoundException(
        `Review with ID ${reviewId} not found for Restaurant ${restaurantId}`,
      );
    }
    return review;
  }

  // Delete Review For Access User
  async deleteReview(restaurantId: number, reviewId: number) {
    const review = await this.reviewsRepository.findOne({
      where: { id: reviewId, restaurant: { id: restaurantId } },
    });

    if (!review) {
      throw new NotFoundException('Not found this review');
    }
    await this.reviewsRepository.remove(review);
    return { message: 'Deleted' };
  }

  // Transaction
  async addReviewwithTransaction(
    restaurantId: number,
    reviewData: Partial<Review>,
    userId: number,
  ) {
    // 1] Start Transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // get resturant ely hakhosh f 3amlyt el transaction
      const restaurant = await queryRunner.manager.findOne(Restaurant, {
        where: { id: restaurantId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!restaurant) {
        throw new NotFoundException('Not Found Resturant');
      }
      // create new Review for Transaction
      const newReview = queryRunner.manager.create(Review, {
        ...reviewData,
        restaurant,
        userId,
      });
      await queryRunner.manager.save(newReview);

      // Get All Average Reviews
      const allReviews = await queryRunner.manager.find(Review, {
        where: { restaurant: { id: restaurantId } },
      });
      const totalRating = allReviews.reduce(
        (sum, review) => sum + review.rating,
        0,
      );
      restaurant.averageRating = totalRating / allReviews.length;

      // update data of resturant
      await queryRunner.manager.save(restaurant);

      // b kda el transaction nag7 f ne3mlo commit
      await queryRunner.commitTransaction();

      // Enable socket here after Transaction
      this.reviewsGateway.notifyNewReview(restaurantId.toString(), newReview);

      return newReview;
    } catch (error) {
      // in case Error (rollback)
      await queryRunner.rollbackTransaction();
      throw error;
      // ne2fl el transaction
    } finally {
      await queryRunner.release();
    }
  }
  // To Search Restaurants about Query Builder
  async searchRestaurants(filters: {
    cuisine?: string;
    minRating?: number;
    isVeganFriendly?: boolean;
    location?: string;
  }): Promise<Restaurant[]> {
    // Build Dynamic Query
    const query = this.restaurantsRepository
      .createQueryBuilder('restaurant')
      .leftJoinAndSelect('restaurant.reviews', 'review');
    // handed el filters (parameters) 3ala el req ely gy
    if (filters.cuisine) {
      query.andWhere('restaurant.cuisuneType LIKE : cuisine', {
        cuisine: `%${filters.cuisine}%`,
      });
    }
    if (filters.minRating) {
      query.andHaving(`AVG(review.rating)>= : minRating`, {
        minRating: filters.minRating,
      });
    }

    if (filters.isVeganFriendly !== undefined) {
      query.andWhere('restaurant.isVeganFriendly = :isVeganFriendly', {
        isVeganFriendly: filters.isVeganFriendly,
      });
    }

    if (filters.location) {
      query.andWhere('restaurant.address LIKE : Location', {
        location: `%${filters.location}%`,
      });
    }
    return await query.getMany();
  }
}
