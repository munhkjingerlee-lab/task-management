import { BadRequestException, Body, Controller, ForbiddenException, Get, NotFoundException, Param, ParseIntPipe, Patch } from '@nestjs/common';
import {
  ApiBearerAuth, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrentUser, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { User } from '../entities/user.entity';
import { UpdateRoleDto } from './dto/users.dto';

@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: '401 - Token байхгүй / хүчингүй' })
@ApiForbiddenResponse({ description: '403 - Эрхгүй' })
@Controller('users')
export class UsersController {
  constructor(@InjectRepository(User) private users: Repository<User>) {}

  @Roles(Role.ADMIN)
  @Get()
  @ApiOperation({ summary: 'Хэрэглэгчдийн жагсаалт (ADMIN)' })
  findAll() {
    return this.users.find({ order: { id: 'ASC' } });
  }

  @Get('assignees')
  @ApiOperation({ summary: 'Хариуцагч сонгох жагсаалт (зөвхөн id, нэр)' })
  assignees() {
    return this.users.find({ select: { id: true, name: true }, order: { name: 'ASC' } });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Хэрэглэгчийн мэдээлэл (ADMIN эсвэл өөрөө)' })
  @ApiNotFoundResponse({ description: '404 - Хэрэглэгч олдсонгүй' })
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() me: User) {
    if (me.role !== Role.ADMIN && me.id !== id) throw new ForbiddenException('Танд энэ мэдээллийг харах эрх байхгүй');
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    return user;
  }

  @Roles(Role.ADMIN)
  @Patch(':id/role')
  @ApiOperation({ summary: 'Хэрэглэгчийн эрх өөрчлөх (ADMIN)' })
  @ApiNotFoundResponse({ description: '404 - Хэрэглэгч олдсонгүй' })
  async setRole(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto, @CurrentUser() me: User) {
    if (me.id === id && dto.role !== Role.ADMIN) {
      throw new BadRequestException('Өөрийн ADMIN эрхийг бууруулах боломжгүй');
    }
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    user.role = dto.role;
    return this.users.save(user);
  }
}
