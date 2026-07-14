import { WorkerHost } from '@nestjs/bullmq';
import { NotificationsService } from '../notifications/notifications.service';
import { AdvertisementsRepository } from './advertisements.repository';
export declare class AdvertisementsExpiryProcessor extends WorkerHost {
    private readonly repository;
    private readonly notifications;
    private readonly logger;
    constructor(repository: AdvertisementsRepository, notifications: NotificationsService);
    process(): Promise<void>;
}
