"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const common_module_1 = require("../../common/common.module");
const audit_log_module_1 = require("../audit-log/audit-log.module");
const notifications_module_1 = require("../notifications/notifications.module");
const users_module_1 = require("../users/users.module");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const jwt_auth_guard_1 = require("./guards/jwt-auth.guard");
const roles_guard_1 = require("./guards/roles.guard");
const same_origin_guard_1 = require("./guards/same-origin.guard");
const password_reset_token_repository_1 = require("./repositories/password-reset-token.repository");
const refresh_token_repository_1 = require("./repositories/refresh-token.repository");
const token_service_1 = require("./token.service");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            jwt_1.JwtModule.register({}),
            common_module_1.CommonModule,
            audit_log_module_1.AuditLogModule,
            users_module_1.UsersModule,
            notifications_module_1.NotificationsModule,
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [
            auth_service_1.AuthService,
            token_service_1.TokenService,
            refresh_token_repository_1.RefreshTokenRepository,
            password_reset_token_repository_1.PasswordResetTokenRepository,
            jwt_auth_guard_1.JwtAuthGuard,
            roles_guard_1.RolesGuard,
            same_origin_guard_1.SameOriginGuard,
        ],
        exports: [
            jwt_1.JwtModule,
            token_service_1.TokenService,
            auth_service_1.AuthService,
            jwt_auth_guard_1.JwtAuthGuard,
            roles_guard_1.RolesGuard,
            same_origin_guard_1.SameOriginGuard,
        ],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map