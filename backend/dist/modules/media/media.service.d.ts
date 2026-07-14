import { ConfigService } from '@nestjs/config';
export type UploadResourceType = 'image' | 'video' | 'raw';
export declare class MediaService {
    private readonly config;
    constructor(config: ConfigService);
    generateUploadSignature(resourceType: UploadResourceType): {
        signature: string;
        timestamp: number;
        folder: string;
        allowedFormats: string;
        apiKey: string;
        cloudName: string;
        resourceType: UploadResourceType;
        uploadUrl: string;
    };
}
