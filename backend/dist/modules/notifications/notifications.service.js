"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const paginated_result_interface_1 = require("../../common/interfaces/paginated-result.interface");
const prisma_1 = require("../../../generated/prisma");
const users_repository_1 = require("../users/users.repository");
const notifications_gateway_1 = require("./notifications.gateway");
const notifications_repository_1 = require("./notifications.repository");
let NotificationsService = class NotificationsService {
    notifications;
    usersRepository;
    gateway;
    constructor(notifications, usersRepository, gateway) {
        this.notifications = notifications;
        this.usersRepository = usersRepository;
        this.gateway = gateway;
    }
    async notify(userId, input) {
        const notification = await this.notifications.create({
            userId,
            ...input,
        });
        this.gateway.notifyUser(userId, notification);
        return notification;
    }
    async notifyMany(userIds, input) {
        return Promise.all(userIds.map((userId) => this.notify(userId, input)));
    }
    async notifyAllAdmins(input) {
        const admins = await this.usersRepository.findAllByRole(prisma_1.Role.SUPER_ADMIN);
        return this.notifyMany(admins.map((admin) => admin.id), input);
    }
    async listForUser(userId, query) {
        const { items, total } = await this.notifications.findManyForUser(userId, {
            unreadOnly: query.unreadOnly,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return (0, paginated_result_interface_1.paginate)(items, total, query.page, query.limit);
    }
    unreadCount(userId) {
        return this.notifications.countUnread(userId);
    }
    markRead(id, userId) {
        return this.notifications.markRead(id, userId);
    }
    markAllRead(userId) {
        return this.notifications.markAllRead(userId);
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notifications_repository_1.NotificationsRepository,
        users_repository_1.UsersRepository,
        notifications_gateway_1.NotificationsGateway])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map