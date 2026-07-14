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
exports.PublicTagsController = void 0;
const common_1 = require("@nestjs/common");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const tags_repository_1 = require("./tags.repository");
let PublicTagsController = class PublicTagsController {
    tagsRepository;
    constructor(tagsRepository) {
        this.tagsRepository = tagsRepository;
    }
    list() {
        return this.tagsRepository.findAll();
    }
};
exports.PublicTagsController = PublicTagsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PublicTagsController.prototype, "list", null);
exports.PublicTagsController = PublicTagsController = __decorate([
    (0, common_1.Controller)('public/tags'),
    (0, public_decorator_1.Public)(),
    __metadata("design:paramtypes", [tags_repository_1.TagsRepository])
], PublicTagsController);
//# sourceMappingURL=public-tags.controller.js.map