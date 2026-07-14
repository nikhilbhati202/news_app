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
exports.PublicArticlesController = void 0;
const common_1 = require("@nestjs/common");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const articles_service_1 = require("./articles.service");
const list_public_articles_query_dto_1 = require("./dto/list-public-articles-query.dto");
let PublicArticlesController = class PublicArticlesController {
    articlesService;
    constructor(articlesService) {
        this.articlesService = articlesService;
    }
    list(query) {
        return this.articlesService.listPublic(query);
    }
    trending() {
        return this.articlesService.getTrending();
    }
    getBySlug(slug) {
        return this.articlesService.getPublicBySlug(slug);
    }
    async recordView(slug) {
        await this.articlesService.recordView(slug);
        return { recorded: true };
    }
};
exports.PublicArticlesController = PublicArticlesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_public_articles_query_dto_1.ListPublicArticlesQueryDto]),
    __metadata("design:returntype", void 0)
], PublicArticlesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('trending'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PublicArticlesController.prototype, "trending", null);
__decorate([
    (0, common_1.Get)(':slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PublicArticlesController.prototype, "getBySlug", null);
__decorate([
    (0, common_1.Patch)(':slug/view'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicArticlesController.prototype, "recordView", null);
exports.PublicArticlesController = PublicArticlesController = __decorate([
    (0, common_1.Controller)('public/articles'),
    (0, public_decorator_1.Public)(),
    __metadata("design:paramtypes", [articles_service_1.ArticlesService])
], PublicArticlesController);
//# sourceMappingURL=public-articles.controller.js.map