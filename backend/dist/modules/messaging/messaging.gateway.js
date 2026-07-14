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
var MessagingGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagingGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const socket_auth_service_1 = require("../../common/websockets/socket-auth.service");
const prisma_1 = require("../../../generated/prisma");
const messaging_service_1 = require("./messaging.service");
const ADMIN_ROOM = 'admins';
function conversationRoom(conversationId) {
    return `conversation:${conversationId}`;
}
let MessagingGateway = MessagingGateway_1 = class MessagingGateway {
    socketAuth;
    messagingService;
    server;
    logger = new common_1.Logger(MessagingGateway_1.name);
    constructor(socketAuth, messagingService) {
        this.socketAuth = socketAuth;
        this.messagingService = messagingService;
    }
    async handleConnection(client) {
        try {
            const payload = await this.socketAuth.authenticate(client);
            client.data.user = payload;
            if (payload.role === prisma_1.Role.NEWS_REPORTER) {
                const conversation = await this.messagingService.getOrCreateConversationForReporter(payload.sub);
                await client.join(conversationRoom(conversation.id));
            }
            else {
                await client.join(ADMIN_ROOM);
            }
        }
        catch {
            this.logger.warn(`Rejected unauthenticated socket connection ${client.id}`);
            client.disconnect(true);
        }
    }
    handleDisconnect(client) {
        this.logger.debug(`Socket disconnected: ${client.id}`);
    }
    async handleJoinConversation(client, data) {
        const user = client.data.user;
        await this.messagingService.getConversationOrThrow(data.conversationId, {
            id: user.sub,
            role: user.role,
        });
        await client.join(conversationRoom(data.conversationId));
    }
    handleTyping(client, data) {
        client.to(conversationRoom(data.conversationId)).emit('typing', {
            conversationId: data.conversationId,
            userId: client.data.user.sub,
            isTyping: data.isTyping,
        });
    }
    async handleSendMessage(client, data) {
        const user = client.data.user;
        const message = await this.messagingService.sendMessage(data.conversationId, { id: user.sub, role: user.role }, { body: data.body, attachmentUrl: data.attachmentUrl, attachmentType: data.attachmentType });
        this.broadcastNewMessage(data.conversationId, message);
        return message;
    }
    async handleMarkRead(client, data) {
        const user = client.data.user;
        const read = await this.messagingService.markRead(data.conversationId, {
            id: user.sub,
            role: user.role,
        });
        this.broadcastReadReceipt(data.conversationId, user.sub, read.lastReadAt);
        return read;
    }
    broadcastNewMessage(conversationId, message) {
        this.server
            .to(conversationRoom(conversationId))
            .emit('new_message', message);
        this.server
            .to(ADMIN_ROOM)
            .emit('conversation_updated', { conversationId, message });
    }
    broadcastReadReceipt(conversationId, userId, lastReadAt) {
        this.server
            .to(conversationRoom(conversationId))
            .emit('read_receipt', { conversationId, userId, lastReadAt });
    }
};
exports.MessagingGateway = MessagingGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", Function)
], MessagingGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join_conversation'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MessagingGateway.prototype, "handleJoinConversation", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MessagingGateway.prototype, "handleTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('send_message'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MessagingGateway.prototype, "handleSendMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('mark_read'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MessagingGateway.prototype, "handleMarkRead", null);
exports.MessagingGateway = MessagingGateway = MessagingGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: { origin: process.env.CORS_ORIGIN, credentials: true },
    }),
    __metadata("design:paramtypes", [socket_auth_service_1.SocketAuthService,
        messaging_service_1.MessagingService])
], MessagingGateway);
//# sourceMappingURL=messaging.gateway.js.map