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
exports.ArticlesQueueService = exports.ARTICLES_PUBLISH_QUEUE = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const bullmq_2 = require("bullmq");
exports.ARTICLES_PUBLISH_QUEUE = 'articles-publish';
let ArticlesQueueService = class ArticlesQueueService {
    queue;
    constructor(queue) {
        this.queue = queue;
    }
    async schedulePublish(articleId, publishAt) {
        await this.cancelScheduledPublish(articleId);
        const delay = Math.max(0, publishAt.getTime() - Date.now());
        await this.queue.add('publish-scheduled', { articleId }, { jobId: articleId, delay, removeOnComplete: true, removeOnFail: true });
    }
    async cancelScheduledPublish(articleId) {
        const existing = await this.queue.getJob(articleId);
        if (existing) {
            await existing.remove();
        }
    }
};
exports.ArticlesQueueService = ArticlesQueueService;
exports.ArticlesQueueService = ArticlesQueueService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)(exports.ARTICLES_PUBLISH_QUEUE)),
    __metadata("design:paramtypes", [bullmq_2.Queue])
], ArticlesQueueService);
//# sourceMappingURL=articles-queue.service.js.map