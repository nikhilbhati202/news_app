import { ConfigService } from '@nestjs/config';
export declare class SiteRevalidationService {
    private readonly config;
    private readonly logger;
    constructor(config: ConfigService);
    revalidateTag(tag: string): Promise<void>;
}
