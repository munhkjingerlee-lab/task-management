import * as bcrypt from 'bcryptjs';
import dataSource from './data-source';
import { Role, TaskPriority as P, TaskStatus as S } from './common/enums';
import { Task } from './entities/task.entity';
import { User } from './entities/user.entity';

async function main() {
  const ds = await dataSource.initialize();
  const users = ds.getRepository(User);
  const tasks = ds.getRepository(Task);

  if ((await users.count()) > 0) {
    console.log('Өгөгдөл аль хэдийн байна, seed алгаслаа.');
    return ds.destroy();
  }

  const mk = async (name: string, email: string, pass: string, role: Role) =>
    users.save(users.create({ name, email, role, passwordHash: await bcrypt.hash(pass, 10) }));
  const admin = await mk('Админ', 'admin@example.com', 'Admin123!', Role.ADMIN);
  const u1 = await mk('Хэрэглэгч 1', 'user1@example.com', 'User1Pass123!', Role.USER);
  const u2 = await mk('Хэрэглэгч 2', 'user2@example.com', 'User2Pass123!', Role.USER);

  const d = (days: number) => new Date(Date.now() + days * 86400000);
  const rows = [
    ['Login page хөгжүүлэх', 'Нэвтрэх хуудасны UI болон validation', S.TODO, P.HIGH, d(5), u1, admin],
    ['REST API холбох', 'Frontend-ийг NestJS API-тай холбох', S.IN_PROGRESS, P.MEDIUM, d(3), u2, admin],
    ['Database schema зохиох', 'users, tasks хүснэгтүүдийн бүтэц', S.DONE, P.LOW, d(-2), u1, u1],
    ['Swagger баримтжуулалт бичих', 'Бүх endpoint-ийн request/response тайлбар', S.TODO, P.MEDIUM, d(7), u2, admin],
    ['Dashboard хуудас хийх', 'Бодит статистик харуулах', S.IN_PROGRESS, P.HIGH, d(2), u1, u1],
    ['JWT guard тохируулах', 'Token шалгах, role guard', S.DONE, P.HIGH, d(-5), u2, admin],
    ['Unit тест бичих', 'Auth болон Tasks service-ийн тест', S.TODO, P.LOW, d(-1), u1, u1],
    ['README бичих', 'Суулгах, ажиллуулах заавар', S.TODO, P.MEDIUM, d(-3), u2, u2],
    ['Хэрэглэгчийн эрхийн хуудас', 'ADMIN хэрэглэгчийн эрх өөрчлөх', S.IN_PROGRESS, P.MEDIUM, d(4), u2, admin],
    ['GitHub-д байршуулах', 'Repository үүсгэж, код push хийх', S.DONE, P.LOW, d(-7), u1, u1],
  ] as const;

  await tasks.save(
    rows.map(([title, description, status, priority, dueDate, assignee, creator]) =>
      tasks.create({ title, description, status, priority, dueDate, assignedTo: assignee.id, createdBy: creator.id }),
    ),
  );
  console.log('Seed амжилттай: 1 ADMIN, 2 USER, 10 даалгавар.');
  await ds.destroy();
}

main().catch((e) => { console.error(e); process.exit(1); });
