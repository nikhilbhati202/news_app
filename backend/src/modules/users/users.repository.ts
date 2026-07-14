import { Injectable } from '@nestjs/common';
import { Prisma, Role } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';

export interface FindByRoleFilters {
  search?: string;
  isActive?: boolean;
  skip: number;
  take: number;
}

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  create(data: Prisma.UserCreateInput) {
    return this.prisma.user.create({ data });
  }

  async findManyByRole(role: Role, filters: FindByRoleFilters) {
    const where: Prisma.UserWhereInput = {
      role,
      ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
      ...(filters.search
        ? { email: { contains: filters.search, mode: 'insensitive' as const } }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: filters.skip,
        take: filters.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, total };
  }

  findByIdAndRole(id: string, role: Role) {
    return this.prisma.user.findFirst({ where: { id, role } });
  }

  /** Unpaginated — used to fan out notifications to every admin, not for list UIs. */
  findAllByRole(role: Role) {
    return this.prisma.user.findMany({ where: { role, isActive: true } });
  }

  delete(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }

  update(id: string, data: Prisma.UserUpdateInput) {
    return this.prisma.user.update({ where: { id }, data });
  }

  recordFailedLogin(id: string, attempts: number, lockedUntil: Date | null) {
    return this.prisma.user.update({
      where: { id },
      data: { failedLoginAttempts: attempts, lockedUntil },
    });
  }

  resetLoginAttempts(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
  }

  setPassword(id: string, passwordHash: string, mustChangePassword: boolean) {
    return this.prisma.user.update({
      where: { id },
      // A successful password change/reset is a strong ownership signal —
      // clear any lockout so a legitimate reset doesn't stay locked out.
      data: {
        passwordHash,
        mustChangePassword,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }
}
