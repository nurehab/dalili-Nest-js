/* eslint-disable prettier/prettier */
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Observable } from 'rxjs';
import type { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean>  {
    // Make Request [Generate Request to use it in Token]
    const request = context.switchToHttp().getRequest<Request>();
    // give me Token if exist in Request (request.headers.authorization) by using el method => extractTokenFromHeader
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('NOT Found Token');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      request['user'] = payload;
    } catch {
      throw new UnauthorizedException('Wrong Token');
    }

    return true;
  }
// Make method for Applying Token
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
