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
var SiteRevalidationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SiteRevalidationService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let SiteRevalidationService = SiteRevalidationService_1 = class SiteRevalidationService {
    config;
    logger = new common_1.Logger(SiteRevalidationService_1.name);
    constructor(config) {
        this.config = config;
    }
    async revalidateTag(tag) {
        const secret = this.config.get('REVALIDATE_SECRET');
        if (!secret)
            return;
        const baseUrl = this.config.get('FRONTEND_INTERNAL_URL') ?? 'http://frontend:3000';
        try {
            const url = new URL('/api/revalidate', baseUrl);
            url.searchParams.set('secret', secret);
            url.searchParams.set('tag', tag);
            const response = await fetch(url, { method: 'POST' });
            if (!response.ok) {
                this.logger.warn(`Revalidation request for tag "${tag}" returned HTTP ${response.status}`);
            }
        }
        catch (error) {
            this.logger.warn(`Failed to revalidate tag "${tag}": ${error.message}`);
        }
    }
};
exports.SiteRevalidationService = SiteRevalidationService;
exports.SiteRevalidationService = SiteRevalidationService = SiteRevalidationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SiteRevalidationService);
//# sourceMappingURL=site-revalidation.service.js.map