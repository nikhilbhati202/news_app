import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { NotificationType } from '../../../generated/prisma';
import { NotificationsService } from '../notifications/notifications.service';
import { AdvertisementsRepository } from './advertisements.repository';
import { ADS_EXPIRY_QUEUE } from './advertisements-queue.service';

const EXPIRY_WARNING_WINDOW_MS = 48 * 60 * 60 * 1000; // FR-NOTIF-1: 48h in advance

@Processor(ADS_EXPIRY_QUEUE)
export class AdvertisementsExpiryProcessor extends WorkerHost {
  private readonly logger = new Logger(AdvertisementsExpiryProcessor.name);

  constructor(
    private readonly repository: AdvertisementsRepository,
    private readonly notifications: NotificationsService,
  ) {
    super();
  }

  async process(): Promise<void> {
    const windowEnd = new Date(Date.now() + EXPIRY_WARNING_WINDOW_MS);
    const expiringSoon =
      await this.repository.findExpiringSoonUnnotified(windowEnd);

    for (const ad of expiringSoon) {
      await this.notifications.notifyAllAdmins({
        type: NotificationType.AD_EXPIRING_SOON,
        title: 'Advertisement expiring soon',
        body: `The ${ad.placementType.toLowerCase()} ad scheduled to end ${ad.scheduleEnd.toLocaleString()} expires within 48 hours.`,
        link: `/admin/advertisements`,
      });
      await this.repository.markExpiryNotified(ad.id, new Date());
    }

    if (expiringSoon.length > 0) {
      this.logger.log(`Notified admins of ${expiringSoon.length} expiring ad(s)`);
    }
  }
}
