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
var NotificationsGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const socket_auth_service_1 = require("../../common/websockets/socket-auth.service");
function userRoom(userId) {
    return `user:${userId}`;
}
let NotificationsGateway = NotificationsGateway_1 = class NotificationsGateway {
    socketAuth;
    server;
    logger = new common_1.Logger(NotificationsGateway_1.name);
    constructor(socketAuth) {
        this.socketAuth = socketAuth;
    }
    async handleConnection(client) {
        try {
            const payload = await this.socketAuth.authenticate(client);
            await client.join(userRoom(payload.sub));
        }
        catch {
            this.logger.warn(`Rejected unauthenticated socket connection ${client.id}`);
            client.disconnect(true);
        }
    }
    handleDisconnect(client) {
        this.logger.debug(`Socket disconnected: ${client.id}`);
    }
    notifyUser(userId, notification) {
        this.server.to(userRoom(userId)).emit('notification', notification);
    }
};
exports.NotificationsGateway = NotificationsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", Function)
], NotificationsGateway.prototype, "server", void 0);
exports.NotificationsGateway = NotificationsGateway = NotificationsGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: { origin: process.env.CORS_ORIGIN, credentials: true },
    }),
    __metadata("design:paramtypes", [socket_auth_service_1.SocketAuthService])
], NotificationsGateway);
//# sourceMappingURL=notifications.gateway.js.map