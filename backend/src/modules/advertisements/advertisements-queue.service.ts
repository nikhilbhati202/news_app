import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

export const ADS_EXPIRY_QUEUE = 'ads-expiry-check';
const REPEAT_JOB_ID = 'ads-expiry-sweep';
const DEFAULT_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

@Injectable()
export class AdvertisementsQueueService implements OnModuleInit {
  constructor(
    @InjectQueue(ADS_EXPIRY_QUEUE) private readonly queue: Queue,
    private readonly config: ConfigService,
  ) {}

  /** Registers the recurring sweep once at boot — re-adding with the same
   * repeat options is idempotent, so this is safe across app restarts. */
  async onModuleInit() {
    const every = Number(
      this.config.get<string>('AD_EXPIRY_CHECK_INTERVAL_MS') ??
        DEFAULT_INTERVAL_MS,
    );
    await this.queue.add(
      'check-expiring-ads',
      {},
      { repeat: { every }, jobId: REPEAT_JOB_ID },
    );
  }
}
