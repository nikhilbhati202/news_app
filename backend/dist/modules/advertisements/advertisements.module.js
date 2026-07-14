"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvertisementsModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const queue_module_1 = require("../../queue/queue.module");
const audit_log_module_1 = require("../audit-log/audit-log.module");
const notifications_module_1 = require("../notifications/notifications.module");
const admin_advertisements_controller_1 = require("./admin-advertisements.controller");
const advertisements_expiry_processor_1 = require("./advertisements-expiry.processor");
const advertisements_queue_service_1 = require("./advertisements-queue.service");
const advertisements_repository_1 = require("./advertisements.repository");
const advertisements_service_1 = require("./advertisements.service");
const public_advertisements_controller_1 = require("./public-advertisements.controller");
let AdvertisementsModule = class AdvertisementsModule {
};
exports.AdvertisementsModule = AdvertisementsModule;
exports.AdvertisementsModule = AdvertisementsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            audit_log_module_1.AuditLogModule,
            notifications_module_1.NotificationsModule,
            queue_module_1.QueueModule,
            bullmq_1.BullModule.registerQueue({ name: advertisements_queue_service_1.ADS_EXPIRY_QUEUE }),
        ],
        controllers: [admin_advertisements_controller_1.AdminAdvertisementsController, public_advertisements_controller_1.PublicAdvertisementsController],
        providers: [
            advertisements_repository_1.AdvertisementsRepository,
            advertisements_service_1.AdvertisementsService,
            advertisements_queue_service_1.AdvertisementsQueueService,
            advertisements_expiry_processor_1.AdvertisementsExpiryProcessor,
        ],
    })
], AdvertisementsModule);
//# sourceMappingURL=advertisements.module.js.map