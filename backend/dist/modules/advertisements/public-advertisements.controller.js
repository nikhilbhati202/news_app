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
exports.PublicAdvertisementsController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const node_crypto_1 = require("node:crypto");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const advertisements_service_1 = require("./advertisements.service");
const placement_query_dto_1 = require("./dto/placement-query.dto");
const record_interaction_dto_1 = require("./dto/record-interaction.dto");
const VISITOR_COOKIE = 'visitor_id';
const VISITOR_COOKIE_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
let PublicAdvertisementsController = class PublicAdvertisementsController {
    advertisementsService;
    config;
    constructor(advertisementsService, config) {
        this.advertisementsService = advertisementsService;
        this.config = config;
    }
    getEligible(query, req, res) {
        const visitorId = this.resolveVisitorId(req, res);
        return this.advertisementsService.getEligibleForPlacement(query.placement, visitorId);
    }
    recordInteraction(id, dto) {
        return this.advertisementsService.recordInteraction(id, dto.type);
    }
    resolveVisitorId(req, res) {
        const existing = req.cookies?.[VISITOR_COOKIE];
        if (existing) {
            return existing;
        }
        const visitorId = (0, node_crypto_1.randomUUID)();
        res.cookie(VISITOR_COOKIE, visitorId, {
            httpOnly: true,
            secure: this.config.get('NODE_ENV') === 'production',
            sameSite: 'lax',
            maxAge: VISITOR_COOKIE_MAX_AGE_MS,
        });
        return visitorId;
    }
};
exports.PublicAdvertisementsController = PublicAdvertisementsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [placement_query_dto_1.PlacementQueryDto, Object, Object]),
    __metadata("design:returntype", void 0)
], PublicAdvertisementsController.prototype, "getEligible", null);
__decorate([
    (0, common_1.Patch)(':id/interact'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, record_interaction_dto_1.RecordInteractionDto]),
    __metadata("design:returntype", void 0)
], PublicAdvertisementsController.prototype, "recordInteraction", null);
exports.PublicAdvertisementsController = PublicAdvertisementsController = __decorate([
    (0, common_1.Controller)('public/advertisements'),
    (0, public_decorator_1.Public)(),
    __metadata("design:paramtypes", [advertisements_service_1.AdvertisementsService,
        config_1.ConfigService])
], PublicAdvertisementsController);
//# sourceMappingURL=public-advertisements.controller.js.map