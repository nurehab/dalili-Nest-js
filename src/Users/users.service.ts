/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepositry: Repository<UserEntity>,
  ) {}
  async create(userData: Partial<UserEntity>): Promise<UserEntity> {
    const user = this.usersRepositry.create(userData);
    return await this.usersRepositry.save(user);
  }
  async findOneSignUp(username: string): Promise<UserEntity | null>{
    return await this.usersRepositry.findOne({where:{username}})
  };
  
  async findOneLogin(username:string):Promise<UserEntity|null>{
    return await this.usersRepositry.findOne({where:{username},select:['id','username','password']})
  }
}
