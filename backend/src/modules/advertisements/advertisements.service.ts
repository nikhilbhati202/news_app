import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type Redis from 'ioredis';
import { AdPlacement } from '../../../generated/prisma';
import {
  paginate,
  PaginatedResult,
} from '../../common/interfaces/paginated-result.interface';
import { REDIS_CLIENT } from '../../redis/redis.module';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AdvertisementsRepository } from './advertisements.repository';
import { CreateAdvertisementDto } from './dto/create-advertisement.dto';
import { ListAdvertisementsQueryDto } from './dto/list-advertisements-query.dto';
import { UpdateAdvertisementDto } from './dto/update-advertisement.dto';

const POPUP_CAP_SECONDS = 30 * 60; // BR-4: at most one popup per session per 30 minutes.
const MAX_BANNER_SIDEBAR_RESULTS = 5;

@Injectable()
export class AdvertisementsService {
  constructor(
    private readonly repository: AdvertisementsRepository,
    private readonly auditLog: AuditLogService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async create(dto: CreateAdvertisementDto, adminId: string) {
    this.assertValidSchedule(dto.scheduleStart, dto.scheduleEnd);

    const ad = await this.repository.create({
      placementType: dto.placementType,
      assetUrl: dto.assetUrl,
      targetRedirectUrl: dto.targetRedirectUrl,
      scheduleStart: new Date(dto.scheduleStart),
      scheduleEnd: new Date(dto.scheduleEnd),
    });

    await this.auditLog.record({
      actorId: adminId,
      action: 'ADVERTISEMENT_CREATED',
      entityType: 'Advertisement',
      entityId: ad.id,
      metadata: { placementType: ad.placementType },
    });

    return ad;
  }

  async update(id: string, dto: UpdateAdvertisementDto, adminId: string) {
    const ad = await this.repository.findById(id);
    if (!ad) {
      throw new NotFoundException('Advertisement not found.');
    }

    const scheduleStart = dto.scheduleStart ?? ad.scheduleStart.toISOString();
    const scheduleEnd = dto.scheduleEnd ?? ad.scheduleEnd.toISOString();
    this.assertValidSchedule(scheduleStart, scheduleEnd);

    const updated = await this.repository.update(id, {
      ...(dto.placementType ? { placementType: dto.placementType } : {}),
      ...(dto.assetUrl ? { assetUrl: dto.assetUrl } : {}),
      ...(dto.targetRedirectUrl
        ? { targetRedirectUrl: dto.targetRedirectUrl }
        : {}),
      ...(dto.scheduleStart
        ? { scheduleStart: new Date(dto.scheduleStart) }
        : {}),
      ...(dto.scheduleEnd ? { scheduleEnd: new Date(dto.scheduleEnd) } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });

    await this.auditLog.record({
      actorId: adminId,
      action: 'ADVERTISEMENT_UPDATED',
      entityType: 'Advertisement',
      entityId: id,
    });

    return updated;
  }

  async remove(id: string, adminId: string) {
    const ad = await this.repository.findById(id);
    if (!ad) {
      throw new NotFoundException('Advertisement not found.');
    }

    await this.repository.delete(id);
    await this.auditLog.record({
      actorId: adminId,
      action: 'ADVERTISEMENT_DELETED',
      entityType: 'Advertisement',
      entityId: id,
    });
  }

  list(query: ListAdvertisementsQueryDto): Promise<PaginatedResult<unknown>> {
    return this.repository
      .findManyForAdmin({
        placementType: query.placementType,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      })
      .then(({ items, total }) =>
        paginate(items, total, query.page, query.limit),
      );
  }

  async getById(id: string) {
    const ad = await this.repository.findById(id);
    if (!ad) {
      throw new NotFoundException('Advertisement not found.');
    }
    return ad;
  }

  /** Public-facing: returns ads eligible to display for a placement right now. */
  async getEligibleForPlacement(placement: AdPlacement, visitorId: string) {
    const now = new Date();

    if (placement === AdPlacement.POPUP) {
      const capKey = `popup:shown:${visitorId}`;
      const alreadyShown = await this.redis.get(capKey);
      if (alreadyShown) {
        return [];
      }

      const [eligible] = await this.repository.findEligible(placement, now, 1);
      if (!eligible) {
        return [];
      }

      // Mark the cap immediately — serving the popup counts as "shown" for BR-4.
      await this.redis.set(capKey, '1', 'EX', POPUP_CAP_SECONDS);
      return [eligible];
    }

    return this.repository.findEligible(
      placement,
      now,
      MAX_BANNER_SIDEBAR_RESULTS,
    );
  }

  async recordInteraction(id: string, type: 'impression' | 'click') {
    const ad = await this.repository.findById(id);
    if (!ad) {
      throw new NotFoundException('Advertisement not found.');
    }
    // Deliberately no IP/user-agent capture here — SRS FR-AD-4 requires
    // telemetry without PII.
    await this.repository.incrementTelemetry(
      id,
      type === 'impression' ? 'impressions' : 'clicks',
    );
  }

  private assertValidSchedule(start: string, end: string) {
    if (new Date(end).getTime() <= new Date(start).getTime()) {
      throw new BadRequestException('scheduleEnd must be after scheduleStart.');
    }
  }
}
