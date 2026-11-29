import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { CurrentUser, Public } from '../common/decorators';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Бүртгүүлэх (Public). Анхны эрх USER' })
  @ApiBadRequestResponse({ description: '400 - Validation алдаа / нууц үг таарахгүй' })
  @ApiConflictResponse({ description: '409 - Email давхцсан' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // минутад 10 оролдлого
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Нэвтэрч JWT access token авах (Public)' })
  @ApiUnauthorizedResponse({ description: '401 - Email эсвэл нууц үг буруу' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Өөрийн мэдээлэл' })
  @ApiUnauthorizedResponse({ description: '401 - Token хүчингүй' })
  me(@CurrentUser() user: User) {
    return this.auth.profile(user);
  }
}
