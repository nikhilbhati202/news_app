import { Injectable } from '@nestjs/common';
import {
  paginate,
  PaginatedResult,
} from '../../common/interfaces/paginated-result.interface';
import { NotificationType, Role } from '../../../generated/prisma';
import { UsersRepository } from '../users/users.repository';
import { ListNotificationsQueryDto } from './dto/list-notifications-query.dto';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsRepository } from './notifications.repository';

export interface NotifyInput {
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notifications: NotificationsRepository,
    private readonly usersRepository: UsersRepository,
    private readonly gateway: NotificationsGateway,
  ) {}

  async notify(userId: string, input: NotifyInput) {
    const notification = await this.notifications.create({
      userId,
      ...input,
    });
    this.gateway.notifyUser(userId, notification);
    return notification;
  }

  async notifyMany(userIds: string[], input: NotifyInput) {
    return Promise.all(userIds.map((userId) => this.notify(userId, input)));
  }

  /** Fans out to every active Super Admin — used for admin-workspace-wide alerts. */
  async notifyAllAdmins(input: NotifyInput) {
    const admins = await this.usersRepository.findAllByRole(Role.SUPER_ADMIN);
    return this.notifyMany(admins.map((admin) => admin.id), input);
  }

  async listForUser(
    userId: string,
    query: ListNotificationsQueryDto,
  ): Promise<PaginatedResult<unknown>> {
    const { items, total } = await this.notifications.findManyForUser(
      userId,
      {
        unreadOnly: query.unreadOnly,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      },
    );
    return paginate(items, total, query.page, query.limit);
  }

  unreadCount(userId: string) {
    return this.notifications.countUnread(userId);
  }

  markRead(id: string, userId: string) {
    return this.notifications.markRead(id, userId);
  }

  markAllRead(userId: string) {
    return this.notifications.markAllRead(userId);
  }
}
