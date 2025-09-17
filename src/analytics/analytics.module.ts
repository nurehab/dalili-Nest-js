/* eslint-disable prettier/prettier */
// analytics/analytics.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { Review } from '../restaurants/review.entity';
import { Restaurant } from '../restaurants/restaurant.entity';



@Module({
  imports: [TypeOrmModule.forFeature([Review, Restaurant])],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
})
export class AnalyticsModule {}
