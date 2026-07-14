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
exports.AdvertisementsQueueService = exports.ADS_EXPIRY_QUEUE = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const bullmq_2 = require("bullmq");
exports.ADS_EXPIRY_QUEUE = 'ads-expiry-check';
const REPEAT_JOB_ID = 'ads-expiry-sweep';
const DEFAULT_INTERVAL_MS = 60 * 60 * 1000;
let AdvertisementsQueueService = class AdvertisementsQueueService {
    queue;
    config;
    constructor(queue, config) {
        this.queue = queue;
        this.config = config;
    }
    async onModuleInit() {
        const every = Number(this.config.get('AD_EXPIRY_CHECK_INTERVAL_MS') ??
            DEFAULT_INTERVAL_MS);
        await this.queue.add('check-expiring-ads', {}, { repeat: { every }, jobId: REPEAT_JOB_ID });
    }
};
exports.AdvertisementsQueueService = AdvertisementsQueueService;
exports.AdvertisementsQueueService = AdvertisementsQueueService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)(exports.ADS_EXPIRY_QUEUE)),
    __metadata("design:paramtypes", [bullmq_2.Queue,
        config_1.ConfigService])
], AdvertisementsQueueService);
//# sourceMappingURL=advertisements-queue.service.js.map