import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Socket } from 'socket.io';
import { AccessTokenPayload } from '../../modules/auth/interfaces/jwt-payload.interface';
export declare class SocketAuthService {
    private readonly jwtService;
    private readonly config;
    constructor(jwtService: JwtService, config: ConfigService);
    authenticate(client: Socket): Promise<AccessTokenPayload>;
}
