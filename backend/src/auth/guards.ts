import {
  CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IS_PUBLIC, ROLES_KEY } from '../common/decorators';
import { Role } from '../common/enums';
import { User } from '../entities/user.entity';

/** Бүх endpoint-д глобал ажиллана (@Public() тэмдэглэгдсэнээс бусад). */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()])) {
      return true;
    }
    const req = ctx.switchToHttp().getRequest();
    const [type, token] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Token байхгүй байна');

    let payload: { sub: number };
    try {
      payload = await this.jwt.verifyAsync(token); // signature + expiration шалгана
    } catch {
      throw new UnauthorizedException('Token хүчингүй эсвэл хугацаа дууссан');
    }
    const user = await this.users.findOneBy({ id: payload.sub });
    if (!user) throw new UnauthorizedException('Хэрэглэгч олдсонгүй');
    req.user = user;
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!roles?.length) return true;
    const { user } = ctx.switchToHttp().getRequest();
    if (!user || !roles.includes(user.role)) throw new ForbiddenException('Танд энэ үйлдлийг хийх эрх байхгүй');
    return true;
  }
}
