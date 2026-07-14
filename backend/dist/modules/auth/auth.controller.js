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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const auth_service_1 = require("./auth.service");
const change_password_dto_1 = require("./dto/change-password.dto");
const forgot_password_dto_1 = require("./dto/forgot-password.dto");
const mfa_dto_1 = require("./dto/mfa.dto");
const login_dto_1 = require("./dto/login.dto");
const reset_password_dto_1 = require("./dto/reset-password.dto");
const public_decorator_1 = require("./decorators/public.decorator");
const current_user_decorator_1 = require("./decorators/current-user.decorator");
const token_service_1 = require("./token.service");
const AUTH_THROTTLE = { default: { limit: 10, ttl: 60_000 } };
let AuthController = class AuthController {
    authService;
    tokenService;
    constructor(authService, tokenService) {
        this.authService = authService;
        this.tokenService = tokenService;
    }
    login(dto, req, res) {
        return this.authService
            .login(dto.email, dto.password, Boolean(dto.rememberMe), requestMeta(req))
            .then((result) => this.respondWithResult(result, res));
    }
    loginMfa(dto, req, res) {
        return this.authService
            .completeMfaLogin(dto.challengeToken, dto.code, requestMeta(req))
            .then((result) => this.respondWithResult(result, res));
    }
    mfaEnable(dto, req, res) {
        return this.authService
            .enableMfa(dto.setupToken, dto.code, requestMeta(req))
            .then((result) => this.respondWithResult(result, res));
    }
    async refresh(req, res) {
        const raw = req.cookies?.[this.tokenService.refreshCookieName];
        if (!raw) {
            throw new common_1.UnauthorizedException('No active session.');
        }
        const result = await this.authService.refresh(raw, requestMeta(req));
        return this.respondWithResult(result, res);
    }
    async logout(req, res) {
        const raw = req.cookies?.[this.tokenService.refreshCookieName];
        await this.authService.logout(raw);
        res.clearCookie(this.tokenService.accessCookieName, this.tokenService.clearCookieOptions());
        res.clearCookie(this.tokenService.refreshCookieName, this.tokenService.clearRefreshCookieOptions());
        return { message: 'Logged out.' };
    }
    me(user) {
        return this.authService.getPublicProfile(user.sub);
    }
    async forgotPassword(dto) {
        await this.authService.forgotPassword(dto.email);
        return {
            message: 'If an account exists for this email, password reset instructions have been sent.',
        };
    }
    async resetPassword(dto) {
        await this.authService.resetPassword(dto.token, dto.newPassword);
        return { message: 'Password has been reset. Please log in.' };
    }
    async changePassword(user, dto, res) {
        await this.authService.changePassword(user.sub, dto.currentPassword, dto.newPassword);
        res.clearCookie(this.tokenService.accessCookieName, this.tokenService.clearCookieOptions());
        res.clearCookie(this.tokenService.refreshCookieName, this.tokenService.clearRefreshCookieOptions());
        return { message: 'Password changed. Please log in again.' };
    }
    respondWithResult(result, res) {
        if (result.kind === 'session') {
            res.cookie(this.tokenService.accessCookieName, result.session.accessToken, this.tokenService.accessCookieOptions());
            res.cookie(this.tokenService.refreshCookieName, result.session.refreshToken, this.tokenService.refreshCookieOptions(result.session.rememberMe));
            return { status: 'authenticated', user: result.user };
        }
        if (result.kind === 'mfa_required') {
            return {
                status: 'mfa_required',
                challengeToken: result.challengeToken,
            };
        }
        return {
            status: 'mfa_setup_required',
            setupToken: result.setupToken,
            qrCodeDataUrl: result.qrCodeDataUrl,
            secret: result.secret,
        };
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)(AUTH_THROTTLE),
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto, Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)(AUTH_THROTTLE),
    (0, common_1.Post)('login/mfa'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mfa_dto_1.MfaVerifyDto, Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "loginMfa", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)(AUTH_THROTTLE),
    (0, common_1.Post)('mfa/enable'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mfa_dto_1.MfaEnableDto, Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "mfaEnable", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "me", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)(AUTH_THROTTLE),
    (0, common_1.Post)('forgot-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.ACCEPTED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [forgot_password_dto_1.ForgotPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)(AUTH_THROTTLE),
    (0, common_1.Post)('reset-password'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reset_password_dto_1.ResetPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
__decorate([
    (0, throttler_1.Throttle)(AUTH_THROTTLE),
    (0, common_1.Post)('change-password'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_password_dto_1.ChangePasswordDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "changePassword", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        token_service_1.TokenService])
], AuthController);
function requestMeta(req) {
    return { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
}
//# sourceMappingURL=auth.controller.js.map