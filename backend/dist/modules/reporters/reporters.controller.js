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
exports.ReportersController = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const list_reporters_query_dto_1 = require("./dto/list-reporters-query.dto");
const provision_reporter_dto_1 = require("./dto/provision-reporter.dto");
const update_reporter_status_dto_1 = require("./dto/update-reporter-status.dto");
const reporters_service_1 = require("./reporters.service");
let ReportersController = class ReportersController {
    reportersService;
    constructor(reportersService) {
        this.reportersService = reportersService;
    }
    provision(dto, admin, req) {
        return this.reportersService.provision(dto, admin.sub, req.ip);
    }
    list(query) {
        return this.reportersService.list(query);
    }
    getById(id) {
        return this.reportersService.getById(id);
    }
    updateStatus(id, dto, admin, req) {
        return this.reportersService.updateStatus(id, dto.isActive, admin.sub, req.ip);
    }
    async remove(id, admin, req) {
        await this.reportersService.remove(id, admin.sub, req.ip);
        return { message: 'Reporter deleted.' };
    }
};
exports.ReportersController = ReportersController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [provision_reporter_dto_1.ProvisionReporterDto, Object, Object]),
    __metadata("design:returntype", void 0)
], ReportersController.prototype, "provision", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_reporters_query_dto_1.ListReportersQueryDto]),
    __metadata("design:returntype", void 0)
], ReportersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReportersController.prototype, "getById", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_reporter_status_dto_1.UpdateReporterStatusDto, Object, Object]),
    __metadata("design:returntype", void 0)
], ReportersController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportersController.prototype, "remove", null);
exports.ReportersController = ReportersController = __decorate([
    (0, common_1.Controller)('admin/reporters'),
    (0, roles_decorator_1.Roles)(prisma_1.Role.SUPER_ADMIN),
    __metadata("design:paramtypes", [reporters_service_1.ReportersService])
], ReportersController);
//# sourceMappingURL=reporters.controller.js.map