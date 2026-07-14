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
exports.SocketAuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const ACCESS_COOKIE = 'access_token';
function parseCookies(header) {
    if (!header)
        return {};
    return header.split(';').reduce((acc, part) => {
        const [key, ...rest] = part.trim().split('=');
        if (key)
            acc[key] = decodeURIComponent(rest.join('='));
        return acc;
    }, {});
}
let SocketAuthService = class SocketAuthService {
    jwtService;
    config;
    constructor(jwtService, config) {
        this.jwtService = jwtService;
        this.config = config;
    }
    async authenticate(client) {
        const cookies = parseCookies(client.handshake.headers.cookie);
        const token = cookies[ACCESS_COOKIE];
        if (!token)
            throw new common_1.UnauthorizedException();
        const payload = await this.jwtService.verifyAsync(token, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET') });
        if (payload.type !== 'access')
            throw new common_1.UnauthorizedException();
        return payload;
    }
};
exports.SocketAuthService = SocketAuthService;
exports.SocketAuthService = SocketAuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], SocketAuthService);
//# sourceMappingURL=socket-auth.service.js.map