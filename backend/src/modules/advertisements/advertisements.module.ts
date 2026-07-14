import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { QueueModule } from '../../queue/queue.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AdminAdvertisementsController } from './admin-advertisements.controller';
import { AdvertisementsExpiryProcessor } from './advertisements-expiry.processor';
import {
  ADS_EXPIRY_QUEUE,
  AdvertisementsQueueService,
} from './advertisements-queue.service';
import { AdvertisementsRepository } from './advertisements.repository';
import { AdvertisementsService } from './advertisements.service';
import { PublicAdvertisementsController } from './public-advertisements.controller';

@Module({
  imports: [
    AuditLogModule,
    NotificationsModule,
    QueueModule,
    BullModule.registerQueue({ name: ADS_EXPIRY_QUEUE }),
  ],
  controllers: [AdminAdvertisementsController, PublicAdvertisementsController],
  providers: [
    AdvertisementsRepository,
    AdvertisementsService,
    AdvertisementsQueueService,
    AdvertisementsExpiryProcessor,
  ],
})
export class AdvertisementsModule {}
