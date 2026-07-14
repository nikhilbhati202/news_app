"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagingModule = void 0;
const common_1 = require("@nestjs/common");
const common_module_1 = require("../../common/common.module");
const notifications_module_1 = require("../notifications/notifications.module");
const admin_messaging_controller_1 = require("./admin-messaging.controller");
const conversations_repository_1 = require("./conversations.repository");
const messages_repository_1 = require("./messages.repository");
const messaging_gateway_1 = require("./messaging.gateway");
const messaging_service_1 = require("./messaging.service");
const reporter_messaging_controller_1 = require("./reporter-messaging.controller");
let MessagingModule = class MessagingModule {
};
exports.MessagingModule = MessagingModule;
exports.MessagingModule = MessagingModule = __decorate([
    (0, common_1.Module)({
        imports: [common_module_1.CommonModule, notifications_module_1.NotificationsModule],
        controllers: [reporter_messaging_controller_1.ReporterMessagingController, admin_messaging_controller_1.AdminMessagingController],
        providers: [
            conversations_repository_1.ConversationsRepository,
            messages_repository_1.MessagesRepository,
            messaging_service_1.MessagingService,
            messaging_gateway_1.MessagingGateway,
        ],
    })
], MessagingModule);
//# sourceMappingURL=messaging.module.js.map