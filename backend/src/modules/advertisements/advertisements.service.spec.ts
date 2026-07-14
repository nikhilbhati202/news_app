import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdPlacement } from '../../../generated/prisma';
import { AdvertisementsService } from './advertisements.service';

function buildAd(overrides: Record<string, unknown> = {}) {
  const now = Date.now();
  return {
    id: 'ad-1',
    placementType: AdPlacement.BANNER,
    assetUrl: 'https://example.com/ad.png',
    targetRedirectUrl: 'https://example.com/promo',
    scheduleStart: new Date(now - 60 * 60 * 1000),
    scheduleEnd: new Date(now + 60 * 60 * 1000),
    isActive: true,
    telemetry: { impressions: 0, clicks: 0 },
    expiryNotifiedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('AdvertisementsService', () => {
  let service: AdvertisementsService;
  let repository: {
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    findById: jest.Mock;
    findManyForAdmin: jest.Mock;
    findEligible: jest.Mock;
    incrementTelemetry: jest.Mock;
  };
  let auditLog: { record: jest.Mock };
  let redis: { get: jest.Mock; set: jest.Mock };

  beforeEach(() => {
    repository = {
      create: jest.fn((data) => Promise.resolve(buildAd(data))),
      update: jest.fn((id, data) => Promise.resolve(buildAd({ id, ...data }))),
      delete: jest.fn(),
      findById: jest.fn(),
      findManyForAdmin: jest.fn(),
      findEligible: jest.fn(),
      incrementTelemetry: jest.fn(),
    };
    auditLog = { record: jest.fn() };
    redis = { get: jest.fn(), set: jest.fn() };

    service = new AdvertisementsService(
      repository as any,
      auditLog as any,
      redis as any,
    );
  });

  describe('create', () => {
    it('rejects a schedule where the end is not after the start', async () => {
      await expect(
        service.create(
          {
            placementType: AdPlacement.BANNER,
            assetUrl: 'https://example.com/ad.png',
            targetRedirectUrl: 'https://example.com/promo',
            scheduleStart: '2026-01-02T00:00:00.000Z',
            scheduleEnd: '2026-01-01T00:00:00.000Z',
          },
          'admin-1',
        ),
      ).rejects.toThrow(BadRequestException);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('creates the ad when the schedule is valid', async () => {
      await service.create(
        {
          placementType: AdPlacement.BANNER,
          assetUrl: 'https://example.com/ad.png',
          targetRedirectUrl: 'https://example.com/promo',
          scheduleStart: '2026-01-01T00:00:00.000Z',
          scheduleEnd: '2026-01-02T00:00:00.000Z',
        },
        'admin-1',
      );
      expect(repository.create).toHaveBeenCalled();
      expect(auditLog.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'ADVERTISEMENT_CREATED' }),
      );
    });
  });

  describe('getEligibleForPlacement — BR-4 popup frequency cap', () => {
    it('returns [] without querying ads when the visitor already saw a popup recently', async () => {
      redis.get.mockResolvedValue('1');

      const result = await service.getEligibleForPlacement(
        AdPlacement.POPUP,
        'visitor-1',
      );

      expect(result).toEqual([]);
      expect(repository.findEligible).not.toHaveBeenCalled();
      expect(redis.set).not.toHaveBeenCalled();
    });

    it('serves a popup and marks the visitor as capped for 30 minutes', async () => {
      redis.get.mockResolvedValue(null);
      repository.findEligible.mockResolvedValue([
        buildAd({ placementType: AdPlacement.POPUP }),
      ]);

      const result = await service.getEligibleForPlacement(
        AdPlacement.POPUP,
        'visitor-1',
      );

      expect(result).toHaveLength(1);
      expect(redis.set).toHaveBeenCalledWith(
        'popup:shown:visitor-1',
        '1',
        'EX',
        30 * 60,
      );
    });

    it('does not set the cap when no popup is eligible', async () => {
      redis.get.mockResolvedValue(null);
      repository.findEligible.mockResolvedValue([]);

      const result = await service.getEligibleForPlacement(
        AdPlacement.POPUP,
        'visitor-1',
      );

      expect(result).toEqual([]);
      expect(redis.set).not.toHaveBeenCalled();
    });

    it('never applies the popup cap to BANNER/SIDEBAR placements', async () => {
      repository.findEligible.mockResolvedValue([
        buildAd(),
        buildAd({ id: 'ad-2' }),
      ]);

      const result = await service.getEligibleForPlacement(
        AdPlacement.BANNER,
        'visitor-1',
      );

      expect(result).toHaveLength(2);
      expect(redis.get).not.toHaveBeenCalled();
    });
  });

  describe('recordInteraction', () => {
    it('404s for an unknown ad', async () => {
      repository.findById.mockResolvedValue(null);
      await expect(
        service.recordInteraction('missing', 'impression'),
      ).rejects.toThrow(NotFoundException);
      expect(repository.incrementTelemetry).not.toHaveBeenCalled();
    });

    it('increments impressions/clicks without recording any PII', async () => {
      repository.findById.mockResolvedValue(buildAd());

      await service.recordInteraction('ad-1', 'click');

      expect(repository.incrementTelemetry).toHaveBeenCalledWith(
        'ad-1',
        'clicks',
      );
    });
  });
});
