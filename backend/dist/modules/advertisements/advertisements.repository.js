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
exports.AdvertisementsRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdvertisementsRepository = class AdvertisementsRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(data) {
        return this.prisma.advertisement.create({ data });
    }
    update(id, data) {
        return this.prisma.advertisement.update({ where: { id }, data });
    }
    delete(id) {
        return this.prisma.advertisement.delete({ where: { id } });
    }
    findById(id) {
        return this.prisma.advertisement.findUnique({ where: { id } });
    }
    async findManyForAdmin(filters) {
        const where = {
            ...(filters.placementType
                ? { placementType: filters.placementType }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.advertisement.findMany({
                where,
                skip: filters.skip,
                take: filters.take,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.advertisement.count({ where }),
        ]);
        return { items, total };
    }
    findEligible(placementType, now, limit) {
        return this.prisma.advertisement.findMany({
            where: {
                placementType,
                isActive: true,
                scheduleStart: { lte: now },
                scheduleEnd: { gte: now },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    findExpiringSoonUnnotified(windowEnd) {
        return this.prisma.advertisement.findMany({
            where: {
                isActive: true,
                expiryNotifiedAt: null,
                scheduleEnd: { lte: windowEnd, gte: new Date() },
            },
        });
    }
    markExpiryNotified(id, at) {
        return this.prisma.advertisement.update({
            where: { id },
            data: { expiryNotifiedAt: at },
        });
    }
    incrementTelemetry(id, field) {
        if (field === 'impressions') {
            return this.prisma.$executeRaw `
        UPDATE advertisements
        SET telemetry = jsonb_set(telemetry, '{impressions}', to_jsonb(COALESCE((telemetry->>'impressions')::int, 0) + 1))
        WHERE id = ${id}
      `;
        }
        return this.prisma.$executeRaw `
      UPDATE advertisements
      SET telemetry = jsonb_set(telemetry, '{clicks}', to_jsonb(COALESCE((telemetry->>'clicks')::int, 0) + 1))
      WHERE id = ${id}
    `;
    }
};
exports.AdvertisementsRepository = AdvertisementsRepository;
exports.AdvertisementsRepository = AdvertisementsRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdvertisementsRepository);
//# sourceMappingURL=advertisements.repository.js.map