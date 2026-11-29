import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, TaskStatus } from '../common/enums';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { CreateTaskDto, QueryTasksDto, UpdateTaskDto } from './dto/tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private tasks: Repository<Task>,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  // ---- эрхийн шалгалт (resource-level authorization) ----
  private isOwner = (t: Task, u: User) => u.role === Role.ADMIN || t.createdBy === u.id;
  private canView = (t: Task, u: User) => this.isOwner(t, u) || t.assignedTo === u.id;

  /** ADMIN бүгдийг, USER зөвхөн өөрийн үүсгэсэн / хуваарилагдсан даалгаврыг харна */
  private scoped(user: User) {
    const qb = this.tasks.createQueryBuilder('t');
    if (user.role !== Role.ADMIN) {
      qb.where('(t.createdBy = :uid OR t.assignedTo = :uid)', { uid: user.id });
    }
    return qb;
  }

  private async getOrFail(id: number) {
    const task = await this.tasks.findOneBy({ id });
    if (!task) throw new NotFoundException('Даалгавар олдсонгүй');
    return task;
  }

  private async assertAssignee(id: number | null | undefined) {
    if (id == null) return;
    if (!(await this.users.existsBy({ id }))) throw new BadRequestException('Хариуцагч бүртгэлгүй байна');
  }

  // ---- CRUD ----
  async findAll(user: User, q: QueryTasksDto) {
    const qb = this.scoped(user)
      .leftJoinAndSelect('t.assignee', 'assignee')
      .leftJoinAndSelect('t.creator', 'creator');

    if (q.search) qb.andWhere('t.title LIKE :search', { search: `%${q.search}%` });
    if (q.status) qb.andWhere('t.status = :status', { status: q.status });
    if (q.priority) qb.andWhere('t.priority = :priority', { priority: q.priority });
    if (q.assignedTo) qb.andWhere('t.assignedTo = :assignedTo', { assignedTo: q.assignedTo });
    if (q.overdue === 'true') {
      qb.andWhere('t.dueDate < :now AND t.status != :done', { now: new Date(), done: TaskStatus.DONE });
    }

    const sortMap: Record<string, string> = {
      createdAt: 't.createdAt', dueDate: 't.dueDate', title: 't.title', priority: 't.priority', status: 't.status',
    };
    qb.orderBy(sortMap[q.sortBy ?? 'createdAt'], q.order ?? 'DESC').addOrderBy('t.id', 'DESC');

    const page = q.page ?? 1;
    const limit = q.limit ?? 10;
    const [items, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();
    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async stats(user: User) {
    const rows = await this.scoped(user)
      .select('t.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('t.status')
      .getRawMany();
    const by = (s: TaskStatus) => Number(rows.find((r) => r.status === s)?.count ?? 0);
    const overdue = await this.scoped(user)
      .andWhere('t.dueDate < :now AND t.status != :done', { now: new Date(), done: TaskStatus.DONE })
      .getCount();
    const todo = by(TaskStatus.TODO), inProgress = by(TaskStatus.IN_PROGRESS), done = by(TaskStatus.DONE);
    return { total: todo + inProgress + done, todo, inProgress, done, overdue };
  }

  async findOne(id: number, user: User) {
    const task = await this.tasks.findOne({ where: { id }, relations: { assignee: true, creator: true } });
    if (!task) throw new NotFoundException('Даалгавар олдсонгүй');
    if (!this.canView(task, user)) throw new ForbiddenException('Танд энэ даалгаврыг харах эрх байхгүй');
    return task;
  }

  async create(user: User, dto: CreateTaskDto) {
    await this.assertAssignee(dto.assignedTo);
    const task = await this.tasks.save(
      this.tasks.create({
        title: dto.title.trim(),
        description: dto.description ?? null,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedTo: dto.assignedTo ?? null,
        createdBy: user.id, // JWT-ээс; body-оос авахгүй
        status: TaskStatus.TODO,
      }),
    );
    return this.findOne(task.id, user);
  }

  async update(id: number, user: User, dto: UpdateTaskDto) {
    const task = await this.getOrFail(id);
    if (!this.isOwner(task, user)) throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN засах эрхтэй');
    await this.assertAssignee(dto.assignedTo);

    const { dueDate, title, ...rest } = dto;
    Object.assign(task, rest);
    if (title !== undefined) task.title = title.trim();
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    await this.tasks.save(task);
    return this.findOne(id, user);
  }

  async updateStatus(id: number, user: User, status: TaskStatus) {
    const task = await this.getOrFail(id);
    if (!this.canView(task, user)) throw new ForbiddenException('Төлөв өөрчлөх эрхгүй байна');
    task.status = status;
    await this.tasks.save(task);
    return this.findOne(id, user);
  }

  async remove(id: number, user: User) {
    const task = await this.getOrFail(id);
    if (!this.isOwner(task, user)) throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN устгах эрхтэй');
    await this.tasks.delete(id);
    return { message: 'Даалгавар устгагдлаа' };
  }
}
