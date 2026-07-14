"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommonModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const hash_service_1 = require("./services/hash.service");
const mfa_service_1 = require("./services/mfa.service");
const site_revalidation_service_1 = require("./services/site-revalidation.service");
const socket_auth_service_1 = require("./websockets/socket-auth.service");
let CommonModule = class CommonModule {
};
exports.CommonModule = CommonModule;
exports.CommonModule = CommonModule = __decorate([
    (0, common_1.Module)({
        imports: [jwt_1.JwtModule.register({})],
        providers: [hash_service_1.HashService, mfa_service_1.MfaService, socket_auth_service_1.SocketAuthService, site_revalidation_service_1.SiteRevalidationService],
        exports: [hash_service_1.HashService, mfa_service_1.MfaService, socket_auth_service_1.SocketAuthService, site_revalidation_service_1.SiteRevalidationService],
    })
], CommonModule);
//# sourceMappingURL=common.module.js.map