import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Socket } from 'socket.io';
import { AccessTokenPayload } from '../../modules/auth/interfaces/jwt-payload.interface';

// Mirrors TokenService.accessCookieName — duplicated as a literal (rather than
// depending on AuthModule) so this shared helper stays free of a module
// cycle with anything AuthModule itself needs to notify through sockets.
const ACCESS_COOKIE = 'access_token';

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {};
  return header.split(';').reduce<Record<string, string>>((acc, part) => {
    const [key, ...rest] = part.trim().split('=');
    if (key) acc[key] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
}

/** Shared cookie-JWT authentication for Socket.IO gateways (Messaging, Notifications). */
@Injectable()
export class SocketAuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async authenticate(client: Socket): Promise<AccessTokenPayload> {
    const cookies = parseCookies(client.handshake.headers.cookie);
    const token = cookies[ACCESS_COOKIE];
    if (!token) throw new UnauthorizedException();

    const payload = await this.jwtService.verifyAsync<AccessTokenPayload>(
      token,
      { secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET') },
    );
    if (payload.type !== 'access') throw new UnauthorizedException();

    return payload;
  }
}
