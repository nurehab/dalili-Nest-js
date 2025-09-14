/* eslint-disable prettier/prettier */
import {
  Body,
  ConflictException,
  Controller,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/Users/users.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from 'src/Users/create-user.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // Sign UP
  @Post('signup')
  async signUp(@Body() signupData: CreateUserDto) {
    // Apply if user exist before (authenticated)
    const existUser = await this.usersService.findOneSignUp(signupData.username);
    if (existUser) {
      throw new ConflictException('The user is exist okey!');
    }
    // hash Password
    const hashedPassword = await bcrypt.hash(signupData.password, 10);

    // Create New User And Save it
    const newUser = await this.usersService.create({
      username: signupData.username,
      password: hashedPassword,
    });

    const { password, ...result } = newUser;
    return { message: 'Created User!', user: result };
  }

  // Login
  @Post('login')
  async login(@Body() loginData: { username: string; password: string }) {
    const user = await this.usersService.findOneLogin(loginData.username)
    
    if(!user || !(await bcrypt.compare(loginData.password,user.password))){
      throw new UnauthorizedException('Username or Password is wrong')
    }
    const payload = {sub:user.id,username:user.username}
    const generatetoken = await this.jwtService.signAsync(payload)
    
    const{password,...userWithoutPassword} = user
    return {
      access_token : generatetoken,
      message:'Login successfully',
      user:userWithoutPassword
    }
    
  }
}
