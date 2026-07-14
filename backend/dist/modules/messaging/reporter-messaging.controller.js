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
exports.ReporterMessagingController = void 0;
const common_1 = require("@nestjs/common");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const search_messages_query_dto_1 = require("./dto/search-messages-query.dto");
const send_message_dto_1 = require("./dto/send-message.dto");
const messaging_gateway_1 = require("./messaging.gateway");
const messaging_service_1 = require("./messaging.service");
let ReporterMessagingController = class ReporterMessagingController {
    messagingService;
    gateway;
    constructor(messagingService, gateway) {
        this.messagingService = messagingService;
        this.gateway = gateway;
    }
    async getConversation(user) {
        const conversation = await this.messagingService.getOrCreateConversationForReporter(user.sub);
        return this.messagingService.getConversationOrThrow(conversation.id, {
            id: user.sub,
            role: user.role,
        });
    }
    async getMessages(query, user) {
        const conversation = await this.messagingService.getOrCreateConversationForReporter(user.sub);
        return this.messagingService.listMessages(conversation.id, { id: user.sub, role: user.role }, query);
    }
    async sendMessage(dto, user) {
        const conversation = await this.messagingService.getOrCreateConversationForReporter(user.sub);
        const message = await this.messagingService.sendMessage(conversation.id, { id: user.sub, role: user.role }, dto);
        this.gateway.broadcastNewMessage(conversation.id, message);
        return message;
    }
    async markRead(user) {
        const conversation = await this.messagingService.getOrCreateConversationForReporter(user.sub);
        const read = await this.messagingService.markRead(conversation.id, {
            id: user.sub,
            role: user.role,
        });
        this.gateway.broadcastReadReceipt(conversation.id, user.sub, read.lastReadAt);
        return read;
    }
};
exports.ReporterMessagingController = ReporterMessagingController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReporterMessagingController.prototype, "getConversation", null);
__decorate([
    (0, common_1.Get)('messages'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [search_messages_query_dto_1.SearchMessagesQueryDto, Object]),
    __metadata("design:returntype", Promise)
], ReporterMessagingController.prototype, "getMessages", null);
__decorate([
    (0, common_1.Post)('messages'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_message_dto_1.SendMessageDto, Object]),
    __metadata("design:returntype", Promise)
], ReporterMessagingController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Patch)('read'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReporterMessagingController.prototype, "markRead", null);
exports.ReporterMessagingController = ReporterMessagingController = __decorate([
    (0, common_1.Controller)('messaging/my-conversation'),
    __metadata("design:paramtypes", [messaging_service_1.MessagingService,
        messaging_gateway_1.MessagingGateway])
], ReporterMessagingController);
//# sourceMappingURL=reporter-messaging.controller.js.map