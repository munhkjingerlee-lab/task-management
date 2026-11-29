import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { TaskPriority, TaskStatus } from '../../common/enums';

export class CreateTaskDto {
  @IsString() @IsNotEmpty({ message: 'Даалгаврын нэр заавал байх ёстой' }) @MaxLength(255)
  title: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional() @IsDateString()
  dueDate?: string | null;

  @IsOptional() @IsInt()
  assignedTo?: number | null;
}

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @IsOptional() @IsEnum(TaskStatus)
  status?: TaskStatus;
}

export class UpdateStatusDto {
  @IsEnum(TaskStatus)
  status: TaskStatus;
}

export const SORT_FIELDS = ['createdAt', 'dueDate', 'title', 'priority', 'status'];

export class QueryTasksDto {
  @IsOptional() @IsString()
  search?: string;

  @IsOptional() @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional() @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional() @Type(() => Number) @IsInt()
  assignedTo?: number;

  /** true бол зөвхөн хугацаа хэтэрсэн (дуусаагүй) даалгавар */
  @IsOptional() @IsIn(['true', 'false'])
  overdue?: string;

  @IsOptional() @IsIn(SORT_FIELDS)
  sortBy?: string = 'createdAt';

  @IsOptional() @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50)
  limit?: number = 10;
}
