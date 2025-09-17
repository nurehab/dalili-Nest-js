/* eslint-disable prettier/prettier */
import { Exclude } from 'class-transformer';
import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity()
@Unique(['username'])
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;
  @Column()
  @Exclude()
  password: string;
  @Column({ default: 'user' }) 
  role: string;
}
