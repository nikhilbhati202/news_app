import { UploadSignatureDto } from './dto/upload-signature.dto';
import { MediaService } from './media.service';
export declare class MediaController {
    private readonly mediaService;
    constructor(mediaService: MediaService);
    getUploadSignature(dto: UploadSignatureDto): {
        signature: string;
        timestamp: number;
        folder: string;
        allowedFormats: string;
        apiKey: string;
        cloudName: string;
        resourceType: import("./media.service").UploadResourceType;
        uploadUrl: string;
    };
}
