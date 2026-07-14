"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArticlesModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const common_module_1 = require("../../common/common.module");
const audit_log_module_1 = require("../audit-log/audit-log.module");
const categories_module_1 = require("../categories/categories.module");
const notifications_module_1 = require("../notifications/notifications.module");
const tags_module_1 = require("../tags/tags.module");
const queue_module_1 = require("../../queue/queue.module");
const admin_articles_controller_1 = require("./admin-articles.controller");
const articles_publish_processor_1 = require("./articles-publish.processor");
const articles_queue_service_1 = require("./articles-queue.service");
const articles_repository_1 = require("./articles.repository");
const articles_service_1 = require("./articles.service");
const public_articles_controller_1 = require("./public-articles.controller");
const reporter_articles_controller_1 = require("./reporter-articles.controller");
let ArticlesModule = class ArticlesModule {
};
exports.ArticlesModule = ArticlesModule;
exports.ArticlesModule = ArticlesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            common_module_1.CommonModule,
            audit_log_module_1.AuditLogModule,
            categories_module_1.CategoriesModule,
            notifications_module_1.NotificationsModule,
            tags_module_1.TagsModule,
            queue_module_1.QueueModule,
            bullmq_1.BullModule.registerQueue({ name: articles_queue_service_1.ARTICLES_PUBLISH_QUEUE }),
        ],
        controllers: [
            reporter_articles_controller_1.ReporterArticlesController,
            admin_articles_controller_1.AdminArticlesController,
            public_articles_controller_1.PublicArticlesController,
        ],
        providers: [
            articles_repository_1.ArticlesRepository,
            articles_service_1.ArticlesService,
            articles_queue_service_1.ArticlesQueueService,
            articles_publish_processor_1.ArticlesPublishProcessor,
        ],
    })
], ArticlesModule);
//# sourceMappingURL=articles.module.js.map