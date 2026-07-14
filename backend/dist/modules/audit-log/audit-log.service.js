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
var AuditLogService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogService = void 0;
const common_1 = require("@nestjs/common");
const paginated_result_interface_1 = require("../../common/interfaces/paginated-result.interface");
const audit_log_repository_1 = require("./audit-log.repository");
let AuditLogService = AuditLogService_1 = class AuditLogService {
    repository;
    logger = new common_1.Logger(AuditLogService_1.name);
    constructor(repository) {
        this.repository = repository;
    }
    async record(input) {
        try {
            await this.repository.create({
                actor: input.actorId ? { connect: { id: input.actorId } } : undefined,
                action: input.action,
                entityType: input.entityType,
                entityId: input.entityId,
                metadata: (input.metadata ?? {}),
                ipAddress: input.ipAddress,
            });
        }
        catch (error) {
            this.logger.error(`Failed to record audit event "${input.action}"`, error);
        }
    }
    async list(query) {
        const { items, total } = await this.repository.findMany({
            actorId: query.actorId,
            entityType: query.entityType,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return (0, paginated_result_interface_1.paginate)(items, total, query.page, query.limit);
    }
};
exports.AuditLogService = AuditLogService;
exports.AuditLogService = AuditLogService = AuditLogService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [audit_log_repository_1.AuditLogRepository])
], AuditLogService);
//# sourceMappingURL=audit-log.service.js.map