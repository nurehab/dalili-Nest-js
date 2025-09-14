/* eslint-disable prettier/prettier */
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class ReviewOwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const reviewUserId = parseInt(req.params.userId);
    const currentUserId = req.user?.sub;
    if (reviewUserId !== currentUserId) {
      throw new ForbiddenException('u dont have permission about this');
    }
    return true;
  }
}
