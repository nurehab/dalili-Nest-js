/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Restaurant } from './restaurant.entity';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { Review } from './review.entity';

@Injectable()
export class RestaurantsService {
  constructor(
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
    return await this.restaurantsRepository.save(newRestaurant);
  }

  async findAll(): Promise<Restaurant[]> {
    return await this.restaurantsRepository.find({ relations: ['reviews'] }); // relations nafs fekrt el populate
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
}
