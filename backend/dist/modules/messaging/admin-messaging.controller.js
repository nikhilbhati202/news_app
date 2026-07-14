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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminMessagingController = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const search_messages_query_dto_1 = require("./dto/search-messages-query.dto");
const send_message_dto_1 = require("./dto/send-message.dto");
const messaging_gateway_1 = require("./messaging.gateway");
const messaging_service_1 = require("./messaging.service");
let AdminMessagingController = class AdminMessagingController {
    messagingService;
    gateway;
    constructor(messagingService, gateway) {
        this.messagingService = messagingService;
        this.gateway = gateway;
    }
    list(admin) {
        return this.messagingService.listConversationsForAdmin(admin.sub);
    }
    getMessages(id, query, admin) {
        return this.messagingService.listMessages(id, { id: admin.sub, role: admin.role }, query);
    }
    async sendMessage(id, dto, admin) {
        const message = await this.messagingService.sendMessage(id, { id: admin.sub, role: admin.role }, dto);
        this.gateway.broadcastNewMessage(id, message);
        return message;
    }
    async markRead(id, admin) {
        const read = await this.messagingService.markRead(id, {
            id: admin.sub,
            role: admin.role,
        });
        this.gateway.broadcastReadReceipt(id, admin.sub, read.lastReadAt);
        return read;
    }
};
exports.AdminMessagingController = AdminMessagingController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminMessagingController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id/messages'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, search_messages_query_dto_1.SearchMessagesQueryDto, Object]),
    __metadata("design:returntype", void 0)
], AdminMessagingController.prototype, "getMessages", null);
__decorate([
    (0, common_1.Post)(':id/messages'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, send_message_dto_1.SendMessageDto, Object]),
    __metadata("design:returntype", Promise)
], AdminMessagingController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Patch)(':id/read'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminMessagingController.prototype, "markRead", null);
exports.AdminMessagingController = AdminMessagingController = __decorate([
    (0, common_1.Controller)('admin/messaging/conversations'),
    (0, roles_decorator_1.Roles)(prisma_1.Role.SUPER_ADMIN),
    __metadata("design:paramtypes", [messaging_service_1.MessagingService,
        messaging_gateway_1.MessagingGateway])
], AdminMessagingController);
//# sourceMappingURL=admin-messaging.controller.js.map