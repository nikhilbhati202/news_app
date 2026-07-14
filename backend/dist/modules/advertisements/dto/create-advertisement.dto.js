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
exports.CreateAdvertisementDto = void 0;
const class_validator_1 = require("class-validator");
const prisma_1 = require("../../../../generated/prisma");
class CreateAdvertisementDto {
    placementType;
    assetUrl;
    targetRedirectUrl;
    scheduleStart;
    scheduleEnd;
}
exports.CreateAdvertisementDto = CreateAdvertisementDto;
__decorate([
    (0, class_validator_1.IsIn)(Object.values(prisma_1.AdPlacement)),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "placementType", void 0);
__decorate([
    (0, class_validator_1.IsUrl)({ require_tld: false }),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "assetUrl", void 0);
__decorate([
    (0, class_validator_1.IsUrl)({ require_tld: false }),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "targetRedirectUrl", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "scheduleStart", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateAdvertisementDto.prototype, "scheduleEnd", void 0);
//# sourceMappingURL=create-advertisement.dto.js.map