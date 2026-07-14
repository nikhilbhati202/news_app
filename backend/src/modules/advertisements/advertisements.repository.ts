import { Injectable } from '@nestjs/common';
import { AdPlacement, Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdvertisementsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.AdvertisementCreateInput) {
    return this.prisma.advertisement.create({ data });
  }

  update(id: string, data: Prisma.AdvertisementUpdateInput) {
    return this.prisma.advertisement.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.advertisement.delete({ where: { id } });
  }

  findById(id: string) {
    return this.prisma.advertisement.findUnique({ where: { id } });
  }

  async findManyForAdmin(filters: {
    placementType?: AdPlacement;
    skip: number;
    take: number;
  }) {
    const where: Prisma.AdvertisementWhereInput = {
      ...(filters.placementType
        ? { placementType: filters.placementType }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.advertisement.findMany({
        where,
        skip: filters.skip,
        take: filters.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.advertisement.count({ where }),
    ]);

    return { items, total };
  }

  /** Active ads for a placement whose schedule window currently covers `now`. */
  findEligible(placementType: AdPlacement, now: Date, limit: number) {
    return this.prisma.advertisement.findMany({
      where: {
        placementType,
        isActive: true,
        scheduleStart: { lte: now },
        scheduleEnd: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /** Active ads ending within the given window that haven't been expiry-notified yet. */
  findExpiringSoonUnnotified(windowEnd: Date) {
    return this.prisma.advertisement.findMany({
      where: {
        isActive: true,
        expiryNotifiedAt: null,
        scheduleEnd: { lte: windowEnd, gte: new Date() },
      },
    });
  }

  markExpiryNotified(id: string, at: Date) {
    return this.prisma.advertisement.update({
      where: { id },
      data: { expiryNotifiedAt: at },
    });
  }

  incrementTelemetry(id: string, field: 'impressions' | 'clicks') {
    // `field` is a fixed internal union (never user input), so it's safe here;
    // jsonb_set's path argument is `text[]`, which needs a literal '{...}' shape
    // rather than a bound parameter.
    if (field === 'impressions') {
      return this.prisma.$executeRaw`
        UPDATE advertisements
        SET telemetry = jsonb_set(telemetry, '{impressions}', to_jsonb(COALESCE((telemetry->>'impressions')::int, 0) + 1))
        WHERE id = ${id}
      `;
    }
    return this.prisma.$executeRaw`
      UPDATE advertisements
      SET telemetry = jsonb_set(telemetry, '{clicks}', to_jsonb(COALESCE((telemetry->>'clicks')::int, 0) + 1))
      WHERE id = ${id}
    `;
  }
}
