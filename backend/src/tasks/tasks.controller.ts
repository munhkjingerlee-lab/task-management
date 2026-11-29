import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators';
import { User } from '../entities/user.entity';
import { CreateTaskDto, QueryTasksDto, UpdateStatusDto, UpdateTaskDto } from './dto/tasks.dto';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: '401 - Token байхгүй / хүчингүй' })
@ApiForbiddenResponse({ description: '403 - Тухайн даалгаварт хандах эрхгүй' })
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Жагсаалт: хайлт, filter, эрэмбэ, pagination' })
  findAll(@CurrentUser() user: User, @Query() q: QueryTasksDto) {
    return this.tasks.findAll(user, q);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Dashboard статистик (USER: өөрийнх, ADMIN: нийт)' })
  stats(@CurrentUser() user: User) {
    return this.tasks.stats(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Даалгаврын дэлгэрэнгүй' })
  @ApiNotFoundResponse({ description: '404 - Даалгавар олдсонгүй' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.tasks.findOne(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Даалгавар үүсгэх (анхны төлөв TODO)' })
  @ApiBadRequestResponse({ description: '400 - Validation алдаа / хариуцагч бүртгэлгүй' })
  create(@CurrentUser() user: User, @Body() dto: CreateTaskDto) {
    return this.tasks.create(user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Даалгавар засах (үүсгэгч эсвэл ADMIN)' })
  @ApiNotFoundResponse({ description: '404 - Даалгавар олдсонгүй' })
  update(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User, @Body() dto: UpdateTaskDto) {
    return this.tasks.update(id, user, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Төлөв өөрчлөх (үүсгэгч, хариуцагч, ADMIN)' })
  @ApiNotFoundResponse({ description: '404 - Даалгавар олдсонгүй' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User, @Body() dto: UpdateStatusDto) {
    return this.tasks.updateStatus(id, user, dto.status);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Даалгавар устгах (үүсгэгч эсвэл ADMIN)' })
  @ApiNotFoundResponse({ description: '404 - Даалгавар олдсонгүй' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.tasks.remove(id, user);
  }
}
