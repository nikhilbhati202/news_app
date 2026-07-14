import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
export declare const ADS_EXPIRY_QUEUE = "ads-expiry-check";
export declare class AdvertisementsQueueService implements OnModuleInit {
    private readonly queue;
    private readonly config;
    constructor(queue: Queue, config: ConfigService);
    onModuleInit(): Promise<void>;
}
