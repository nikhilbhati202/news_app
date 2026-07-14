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
exports.JwtAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const users_repository_1 = require("../../users/users.repository");
const public_decorator_1 = require("../decorators/public.decorator");
let JwtAuthGuard = class JwtAuthGuard {
    reflector;
    jwtService;
    config;
    usersRepository;
    constructor(reflector, jwtService, config, usersRepository) {
        this.reflector = reflector;
        this.jwtService = jwtService;
        this.config = config;
        this.usersRepository = usersRepository;
    }
    async canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }
        const request = context
            .switchToHttp()
            .getRequest();
        const token = request.cookies?.access_token;
        if (!token) {
            throw new common_1.UnauthorizedException('Authentication required.');
        }
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(token, {
                secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
            });
            if (payload.type !== 'access') {
                throw new Error('Invalid token type.');
            }
        }
        catch {
            throw new common_1.UnauthorizedException('Session expired or invalid. Please log in again.');
        }
        const user = await this.usersRepository.findById(payload.sub);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('This account is no longer active.');
        }
        request.user = payload;
        return true;
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        jwt_1.JwtService,
        config_1.ConfigService,
        users_repository_1.UsersRepository])
], JwtAuthGuard);
//# sourceMappingURL=jwt-auth.guard.js.map