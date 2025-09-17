/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ReviewsGateway } from './reviews.gateway';

@Module({
  providers: [ReviewsGateway],
  exports: [ReviewsGateway],
})
export class ReviewsModule {}
