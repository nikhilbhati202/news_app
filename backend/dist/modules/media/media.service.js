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
exports.MediaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cloudinary_1 = require("cloudinary");
const ALLOWED_FORMATS = {
    image: 'jpg,png,webp',
    video: 'mp4',
    raw: 'pdf,doc,docx,xls,xlsx,ppt,pptx,txt,zip',
};
const FOLDERS = {
    image: 'news-app/images',
    video: 'news-app/videos',
    raw: 'news-app/attachments',
};
let MediaService = class MediaService {
    config;
    constructor(config) {
        this.config = config;
        cloudinary_1.v2.config({
            cloud_name: this.config.getOrThrow('CLOUDINARY_CLOUD_NAME'),
            api_key: this.config.getOrThrow('CLOUDINARY_API_KEY'),
            api_secret: this.config.getOrThrow('CLOUDINARY_API_SECRET'),
        });
    }
    generateUploadSignature(resourceType) {
        const timestamp = Math.round(Date.now() / 1000);
        const folder = FOLDERS[resourceType];
        const allowed_formats = ALLOWED_FORMATS[resourceType];
        const paramsToSign = { timestamp, folder, allowed_formats };
        const signature = cloudinary_1.v2.utils.api_sign_request(paramsToSign, this.config.getOrThrow('CLOUDINARY_API_SECRET'));
        return {
            signature,
            timestamp,
            folder,
            allowedFormats: allowed_formats,
            apiKey: this.config.getOrThrow('CLOUDINARY_API_KEY'),
            cloudName: this.config.getOrThrow('CLOUDINARY_CLOUD_NAME'),
            resourceType,
            uploadUrl: `https://api.cloudinary.com/v1_1/${this.config.getOrThrow('CLOUDINARY_CLOUD_NAME')}/${resourceType}/upload`,
        };
    }
};
exports.MediaService = MediaService;
exports.MediaService = MediaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MediaService);
//# sourceMappingURL=media.service.js.map