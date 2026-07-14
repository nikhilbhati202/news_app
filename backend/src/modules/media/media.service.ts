import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

export type UploadResourceType = 'image' | 'video' | 'raw';

const ALLOWED_FORMATS: Record<UploadResourceType, string> = {
  image: 'jpg,png,webp',
  video: 'mp4',
  // "raw" backs chat file attachments (FR-MSG-3) — common document formats only.
  raw: 'pdf,doc,docx,xls,xlsx,ppt,pptx,txt,zip',
};

const FOLDERS: Record<UploadResourceType, string> = {
  image: 'news-app/images',
  video: 'news-app/videos',
  raw: 'news-app/attachments',
};

@Injectable()
export class MediaService {
  constructor(private readonly config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: this.config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
    });
  }

  generateUploadSignature(resourceType: UploadResourceType) {
    const timestamp = Math.round(Date.now() / 1000);
    const folder = FOLDERS[resourceType];
    const allowed_formats = ALLOWED_FORMATS[resourceType];

    const paramsToSign = { timestamp, folder, allowed_formats };
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      this.config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
    );

    return {
      signature,
      timestamp,
      folder,
      allowedFormats: allowed_formats,
      apiKey: this.config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      cloudName: this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      resourceType,
      uploadUrl: `https://api.cloudinary.com/v1_1/${this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME')}/${resourceType}/upload`,
    };
  }
}
