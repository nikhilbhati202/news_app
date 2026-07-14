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
exports.AdminAdvertisementsController = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const advertisements_service_1 = require("./advertisements.service");
const create_advertisement_dto_1 = require("./dto/create-advertisement.dto");
const list_advertisements_query_dto_1 = require("./dto/list-advertisements-query.dto");
const update_advertisement_dto_1 = require("./dto/update-advertisement.dto");
let AdminAdvertisementsController = class AdminAdvertisementsController {
    advertisementsService;
    constructor(advertisementsService) {
        this.advertisementsService = advertisementsService;
    }
    create(dto, admin) {
        return this.advertisementsService.create(dto, admin.sub);
    }
    list(query) {
        return this.advertisementsService.list(query);
    }
    getById(id) {
        return this.advertisementsService.getById(id);
    }
    update(id, dto, admin) {
        return this.advertisementsService.update(id, dto, admin.sub);
    }
    async remove(id, admin) {
        await this.advertisementsService.remove(id, admin.sub);
        return { message: 'Advertisement deleted.' };
    }
};
exports.AdminAdvertisementsController = AdminAdvertisementsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_advertisement_dto_1.CreateAdvertisementDto, Object]),
    __metadata("design:returntype", void 0)
], AdminAdvertisementsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_advertisements_query_dto_1.ListAdvertisementsQueryDto]),
    __metadata("design:returntype", void 0)
], AdminAdvertisementsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminAdvertisementsController.prototype, "getById", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_advertisement_dto_1.UpdateAdvertisementDto, Object]),
    __metadata("design:returntype", void 0)
], AdminAdvertisementsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminAdvertisementsController.prototype, "remove", null);
exports.AdminAdvertisementsController = AdminAdvertisementsController = __decorate([
    (0, common_1.Controller)('admin/advertisements'),
    (0, roles_decorator_1.Roles)(prisma_1.Role.SUPER_ADMIN),
    __metadata("design:paramtypes", [advertisements_service_1.AdvertisementsService])
], AdminAdvertisementsController);
//# sourceMappingURL=admin-advertisements.controller.js.map