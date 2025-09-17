/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, Param, Post, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import type { Request } from 'express';
import { AuthGuard } from 'src/auth/auth.guard';
import { ReviewOwnerGuard } from './review-owner.guard';
import { ApiDoc } from 'src/decorators/api-doc.decorator';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}
  @Get()
  @ApiDoc('Get All Restaurants with Rating')
  findAll() {
    return this.restaurantsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.restaurantsService.findOne(+id);
  }

  @Post()
  create(@Body() createRestaurantDto: CreateRestaurantDto) {
    const newRestaurant = this.restaurantsService.create(createRestaurantDto);
    return { message: 'Added successfuly', data: newRestaurant };
  }

  @Post(':id/reviews')
  @UseGuards(AuthGuard)
  addReview(
    @Param('id') id: string,
    @Body() createReviewDto: CreateReviewDto,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new UnauthorizedException('User not found in request');
    }
    const userId = req.user.sub;
    return this.restaurantsService.addReviewwithTransaction(
      +id,
      createReviewDto,
      userId,
    );
  }

  @Get(':id/reviews')
  getReviews(@Param('id') id: string) {
    return this.restaurantsService.getRestaurantReviews(+id);
  }

  @Get(':id/reviews/:reviewId')
  getReview(
    @Param('id') restaurantId: string,
    @Param('reviewId') reviewId: string,
  ) {
    return this.restaurantsService.getRestaurantreview(
      +restaurantId,
      +reviewId,
    );
  }

  @Delete(':id/reviews/:reviewId')
  @UseGuards(AuthGuard, ReviewOwnerGuard)
  async deleteReview(
    @Param('id') restaurantId: string,
    @Param('reviewId') reviewId: string,
  ) {
    return this.restaurantsService.deleteReview(+restaurantId, +reviewId);
  }

  @Get('search/filters')
  searchRestaurants(
    @Query('cuisine') cuisine?: string,
    @Query('minRating') minRating?: number,
    @Query('isVeganFriendly') isVeganFriendly?: boolean,
    @Query('location') location?: string,
  ) {
    return this.restaurantsService.searchRestaurants({
      cuisine,
      minRating: minRating ?? undefined,
      isVeganFriendly: isVeganFriendly ?? undefined,
      location,
    });
  }
}
