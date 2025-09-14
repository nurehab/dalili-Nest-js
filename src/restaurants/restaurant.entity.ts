/* eslint-disable prettier/prettier */
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Review } from './review.entity';

@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  address: string;

  @Column({ nullable: true }) //optional
  cuisineType: string;

  @Column({ default: false })
  isVeganFriendly: boolean;

  @OneToMany(() => Review, (review) => review.restaurant)
  reviews: Review[];
}
