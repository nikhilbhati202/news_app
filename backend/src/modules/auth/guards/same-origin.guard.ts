import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Defense-in-depth alongside SameSite=Strict cookies (SRS §13): rejects
 * state-changing requests whose Origin doesn't match the configured frontend,
 * so a cookie leaked via another vector still can't be replayed cross-site.
 */
@Injectable()
export class SameOriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    if (SAFE_METHODS.has(request.method)) {
      return true;
    }

    const allowedOrigin = this.config.getOrThrow<string>('CORS_ORIGIN');

    const origin = request.headers.origin;
    if (!origin) {
      // Same-origin requests and non-browser clients (e.g. server-to-server) omit Origin.
      return true;
    }

    if (origin !== allowedOrigin) {
      throw new ForbiddenException('Cross-origin request rejected.');
    }

    return true;
  }
}
