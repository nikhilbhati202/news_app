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
exports.AdvertisementsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const paginated_result_interface_1 = require("../../common/interfaces/paginated-result.interface");
const redis_module_1 = require("../../redis/redis.module");
const audit_log_service_1 = require("../audit-log/audit-log.service");
const advertisements_repository_1 = require("./advertisements.repository");
const POPUP_CAP_SECONDS = 30 * 60;
const MAX_BANNER_SIDEBAR_RESULTS = 5;
let AdvertisementsService = class AdvertisementsService {
    repository;
    auditLog;
    redis;
    constructor(repository, auditLog, redis) {
        this.repository = repository;
        this.auditLog = auditLog;
        this.redis = redis;
    }
    async create(dto, adminId) {
        this.assertValidSchedule(dto.scheduleStart, dto.scheduleEnd);
        const ad = await this.repository.create({
            placementType: dto.placementType,
            assetUrl: dto.assetUrl,
            targetRedirectUrl: dto.targetRedirectUrl,
            scheduleStart: new Date(dto.scheduleStart),
            scheduleEnd: new Date(dto.scheduleEnd),
        });
        await this.auditLog.record({
            actorId: adminId,
            action: 'ADVERTISEMENT_CREATED',
            entityType: 'Advertisement',
            entityId: ad.id,
            metadata: { placementType: ad.placementType },
        });
        return ad;
    }
    async update(id, dto, adminId) {
        const ad = await this.repository.findById(id);
        if (!ad) {
            throw new common_1.NotFoundException('Advertisement not found.');
        }
        const scheduleStart = dto.scheduleStart ?? ad.scheduleStart.toISOString();
        const scheduleEnd = dto.scheduleEnd ?? ad.scheduleEnd.toISOString();
        this.assertValidSchedule(scheduleStart, scheduleEnd);
        const updated = await this.repository.update(id, {
            ...(dto.placementType ? { placementType: dto.placementType } : {}),
            ...(dto.assetUrl ? { assetUrl: dto.assetUrl } : {}),
            ...(dto.targetRedirectUrl
                ? { targetRedirectUrl: dto.targetRedirectUrl }
                : {}),
            ...(dto.scheduleStart
                ? { scheduleStart: new Date(dto.scheduleStart) }
                : {}),
            ...(dto.scheduleEnd ? { scheduleEnd: new Date(dto.scheduleEnd) } : {}),
            ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        });
        await this.auditLog.record({
            actorId: adminId,
            action: 'ADVERTISEMENT_UPDATED',
            entityType: 'Advertisement',
            entityId: id,
        });
        return updated;
    }
    async remove(id, adminId) {
        const ad = await this.repository.findById(id);
        if (!ad) {
            throw new common_1.NotFoundException('Advertisement not found.');
        }
        await this.repository.delete(id);
        await this.auditLog.record({
            actorId: adminId,
            action: 'ADVERTISEMENT_DELETED',
            entityType: 'Advertisement',
            entityId: id,
        });
    }
    list(query) {
        return this.repository
            .findManyForAdmin({
            placementType: query.placementType,
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        })
            .then(({ items, total }) => (0, paginated_result_interface_1.paginate)(items, total, query.page, query.limit));
    }
    async getById(id) {
        const ad = await this.repository.findById(id);
        if (!ad) {
            throw new common_1.NotFoundException('Advertisement not found.');
        }
        return ad;
    }
    async getEligibleForPlacement(placement, visitorId) {
        const now = new Date();
        if (placement === prisma_1.AdPlacement.POPUP) {
            const capKey = `popup:shown:${visitorId}`;
            const alreadyShown = await this.redis.get(capKey);
            if (alreadyShown) {
                return [];
            }
            const [eligible] = await this.repository.findEligible(placement, now, 1);
            if (!eligible) {
                return [];
            }
            await this.redis.set(capKey, '1', 'EX', POPUP_CAP_SECONDS);
            return [eligible];
        }
        return this.repository.findEligible(placement, now, MAX_BANNER_SIDEBAR_RESULTS);
    }
    async recordInteraction(id, type) {
        const ad = await this.repository.findById(id);
        if (!ad) {
            throw new common_1.NotFoundException('Advertisement not found.');
        }
        await this.repository.incrementTelemetry(id, type === 'impression' ? 'impressions' : 'clicks');
    }
    assertValidSchedule(start, end) {
        if (new Date(end).getTime() <= new Date(start).getTime()) {
            throw new common_1.BadRequestException('scheduleEnd must be after scheduleStart.');
        }
    }
};
exports.AdvertisementsService = AdvertisementsService;
exports.AdvertisementsService = AdvertisementsService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)(redis_module_1.REDIS_CLIENT)),
    __metadata("design:paramtypes", [advertisements_repository_1.AdvertisementsRepository,
        audit_log_service_1.AuditLogService, Function])
], AdvertisementsService);
//# sourceMappingURL=advertisements.service.js.map