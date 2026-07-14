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
var AdvertisementsExpiryProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvertisementsExpiryProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const prisma_1 = require("../../../generated/prisma");
const notifications_service_1 = require("../notifications/notifications.service");
const advertisements_repository_1 = require("./advertisements.repository");
const advertisements_queue_service_1 = require("./advertisements-queue.service");
const EXPIRY_WARNING_WINDOW_MS = 48 * 60 * 60 * 1000;
let AdvertisementsExpiryProcessor = AdvertisementsExpiryProcessor_1 = class AdvertisementsExpiryProcessor extends bullmq_1.WorkerHost {
    repository;
    notifications;
    logger = new common_1.Logger(AdvertisementsExpiryProcessor_1.name);
    constructor(repository, notifications) {
        super();
        this.repository = repository;
        this.notifications = notifications;
    }
    async process() {
        const windowEnd = new Date(Date.now() + EXPIRY_WARNING_WINDOW_MS);
        const expiringSoon = await this.repository.findExpiringSoonUnnotified(windowEnd);
        for (const ad of expiringSoon) {
            await this.notifications.notifyAllAdmins({
                type: prisma_1.NotificationType.AD_EXPIRING_SOON,
                title: 'Advertisement expiring soon',
                body: `The ${ad.placementType.toLowerCase()} ad scheduled to end ${ad.scheduleEnd.toLocaleString()} expires within 48 hours.`,
                link: `/admin/advertisements`,
            });
            await this.repository.markExpiryNotified(ad.id, new Date());
        }
        if (expiringSoon.length > 0) {
            this.logger.log(`Notified admins of ${expiringSoon.length} expiring ad(s)`);
        }
    }
};
exports.AdvertisementsExpiryProcessor = AdvertisementsExpiryProcessor;
exports.AdvertisementsExpiryProcessor = AdvertisementsExpiryProcessor = AdvertisementsExpiryProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(advertisements_queue_service_1.ADS_EXPIRY_QUEUE),
    __metadata("design:paramtypes", [advertisements_repository_1.AdvertisementsRepository,
        notifications_service_1.NotificationsService])
], AdvertisementsExpiryProcessor);
//# sourceMappingURL=advertisements-expiry.processor.js.map