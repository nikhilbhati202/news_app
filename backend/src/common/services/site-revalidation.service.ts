import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Calls the frontend's on-demand revalidation route so publishing an article
 * refreshes ISR-cached public pages immediately instead of waiting out the
 * time-based revalidate window.
 */
@Injectable()
export class SiteRevalidationService {
  private readonly logger = new Logger(SiteRevalidationService.name);

  constructor(private readonly config: ConfigService) {}

  async revalidateTag(tag: string): Promise<void> {
    const secret = this.config.get<string>('REVALIDATE_SECRET');
    if (!secret) return;

    const baseUrl =
      this.config.get<string>('FRONTEND_INTERNAL_URL') ?? 'http://frontend:3000';

    try {
      const url = new URL('/api/revalidate', baseUrl);
      url.searchParams.set('secret', secret);
      url.searchParams.set('tag', tag);
      const response = await fetch(url, { method: 'POST' });
      if (!response.ok) {
        this.logger.warn(
          `Revalidation request for tag "${tag}" returned HTTP ${response.status}`,
        );
      }
    } catch (error) {
      // Never let a frontend/network hiccup break the publish flow.
      this.logger.warn(
        `Failed to revalidate tag "${tag}": ${(error as Error).message}`,
      );
    }
  }
}
