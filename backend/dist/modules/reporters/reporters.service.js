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
exports.ReportersService = void 0;
const common_1 = require("@nestjs/common");
const paginated_result_interface_1 = require("../../common/interfaces/paginated-result.interface");
const hash_service_1 = require("../../common/services/hash.service");
const prisma_1 = require("../../../generated/prisma");
const audit_log_service_1 = require("../audit-log/audit-log.service");
const auth_service_1 = require("../auth/auth.service");
const notifications_service_1 = require("../notifications/notifications.service");
const users_repository_1 = require("../users/users.repository");
let ReportersService = class ReportersService {
    usersRepository;
    hashService;
    authService;
    auditLog;
    notifications;
    constructor(usersRepository, hashService, authService, auditLog, notifications) {
        this.usersRepository = usersRepository;
        this.hashService = hashService;
        this.authService = authService;
        this.auditLog = auditLog;
        this.notifications = notifications;
    }
    async provision(dto, adminId, ipAddress) {
        const existing = await this.usersRepository.findByEmail(dto.email);
        if (existing) {
            throw new common_1.ConflictException('A user with this email already exists.');
        }
        const placeholderPassword = this.hashService.generateOpaqueToken().token;
        const passwordHash = await this.hashService.hash(placeholderPassword);
        const user = await this.usersRepository.create({
            email: dto.email,
            passwordHash,
            role: prisma_1.Role.NEWS_REPORTER,
            mustChangePassword: true,
            profileData: {
                ...(dto.displayName ? { displayName: dto.displayName } : {}),
                ...(dto.bio ? { bio: dto.bio } : {}),
            },
        });
        const onboardingToken = await this.authService.issuePasswordResetToken(user.id);
        await this.auditLog.record({
            actorId: adminId,
            action: 'REPORTER_PROVISIONED',
            entityType: 'User',
            entityId: user.id,
            metadata: { email: dto.email },
            ipAddress,
        });
        await this.notifications.notify(user.id, {
            type: prisma_1.NotificationType.REPORTER_PROVISIONED,
            title: 'Welcome to the newsroom',
            body: 'Your reporter account has been created. Use your onboarding link to set a password and get started.',
        });
        console.log(`[dev] Onboarding token for reporter ${dto.email}: ${onboardingToken}`);
        return {
            reporter: toReporterSummary(user),
            onboardingToken,
        };
    }
    async list(query) {
        const { items, total } = await this.usersRepository.findManyByRole(prisma_1.Role.NEWS_REPORTER, {
            search: query.search,
            isActive: query.isActive,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return (0, paginated_result_interface_1.paginate)(items.map(toReporterSummary), total, query.page, query.limit);
    }
    async getById(id) {
        const user = await this.usersRepository.findByIdAndRole(id, prisma_1.Role.NEWS_REPORTER);
        if (!user) {
            throw new common_1.NotFoundException('Reporter not found.');
        }
        return toReporterSummary(user);
    }
    async updateStatus(id, isActive, adminId, ipAddress) {
        const user = await this.usersRepository.findByIdAndRole(id, prisma_1.Role.NEWS_REPORTER);
        if (!user) {
            throw new common_1.NotFoundException('Reporter not found.');
        }
        const updated = await this.usersRepository.update(id, { isActive });
        if (!isActive) {
            await this.authService.revokeAllSessions(id);
        }
        await this.auditLog.record({
            actorId: adminId,
            action: isActive ? 'REPORTER_ENABLED' : 'REPORTER_DISABLED',
            entityType: 'User',
            entityId: id,
            ipAddress,
        });
        return toReporterSummary(updated);
    }
    async remove(id, adminId, ipAddress) {
        const user = await this.usersRepository.findByIdAndRole(id, prisma_1.Role.NEWS_REPORTER);
        if (!user) {
            throw new common_1.NotFoundException('Reporter not found.');
        }
        await this.usersRepository.delete(id);
        await this.auditLog.record({
            actorId: adminId,
            action: 'REPORTER_DELETED',
            entityType: 'User',
            entityId: id,
            metadata: { email: user.email },
            ipAddress,
        });
    }
};
exports.ReportersService = ReportersService;
exports.ReportersService = ReportersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository,
        hash_service_1.HashService,
        auth_service_1.AuthService,
        audit_log_service_1.AuditLogService,
        notifications_service_1.NotificationsService])
], ReportersService);
function toReporterSummary(user) {
    return {
        id: user.id,
        email: user.email,
        isActive: user.isActive,
        mustChangePassword: user.mustChangePassword,
        profileData: user.profileData,
        failedLoginAttempts: user.failedLoginAttempts,
        lockedUntil: user.lockedUntil ? user.lockedUntil.toISOString() : null,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
    };
}
//# sourceMappingURL=reporters.service.js.map