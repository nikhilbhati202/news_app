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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const unique_slug_1 = require("../../common/utils/unique-slug");
const slugify_1 = require("../../common/utils/slugify");
const categories_repository_1 = require("./categories.repository");
let CategoriesService = class CategoriesService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    list(onlyEnabled) {
        return this.repository.findAll(onlyEnabled);
    }
    async getEnabledBySlug(slug) {
        const category = await this.repository.findBySlug(slug);
        if (!category || !category.isEnabled) {
            throw new common_1.NotFoundException('Category not found.');
        }
        return category;
    }
    async create(dto) {
        const existing = await this.repository.findByName(dto.name);
        if (existing) {
            throw new common_1.ConflictException('A category with this name already exists.');
        }
        const base = (0, slugify_1.slugify)(dto.name);
        const slug = await (0, unique_slug_1.generateUniqueSlug)(base, async (candidate) => {
            const matches = await this.repository.findBySlugPrefix(candidate);
            return matches.some((m) => m.slug === candidate);
        });
        return this.repository.create({ name: dto.name, slug });
    }
    async update(id, dto) {
        const category = await this.repository.findById(id);
        if (!category) {
            throw new common_1.NotFoundException('Category not found.');
        }
        if (dto.name && dto.name !== category.name) {
            const existing = await this.repository.findByName(dto.name);
            if (existing) {
                throw new common_1.ConflictException('A category with this name already exists.');
            }
        }
        return this.repository.update(id, {
            name: dto.name,
            isEnabled: dto.isEnabled,
        });
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [categories_repository_1.CategoriesRepository])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map