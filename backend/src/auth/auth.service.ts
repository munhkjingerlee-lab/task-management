import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Role } from '../common/enums';
import { User } from '../entities/user.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
  ) {}

  profile(u: User) {
    return { id: u.id, name: u.name, email: u.email, role: u.role };
  }

  private async session(u: User) {
    return { accessToken: await this.jwt.signAsync({ sub: u.id }), user: this.profile(u) };
  }

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Нууц үг таарахгүй байна');
    }
    const email = dto.email.toLowerCase();
    if (await this.users.findOneBy({ email })) {
      throw new ConflictException('Энэ email бүртгэлтэй байна');
    }
    const user = await this.users.save(
      this.users.create({
        name: dto.name.trim(),
        email,
        role: Role.USER, // анхны эрх үргэлж USER
        passwordHash: await bcrypt.hash(dto.password, 10),
      }),
    );
    return this.session(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: dto.email.toLowerCase() })
      .getOne();
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email эсвэл нууц үг буруу байна');
    }
    return this.session(user);
  }
}
