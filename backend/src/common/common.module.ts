import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { HashService } from './services/hash.service';
import { MfaService } from './services/mfa.service';
import { SiteRevalidationService } from './services/site-revalidation.service';
import { SocketAuthService } from './websockets/socket-auth.service';

@Module({
  imports: [JwtModule.register({})],
  providers: [HashService, MfaService, SocketAuthService, SiteRevalidationService],
  exports: [HashService, MfaService, SocketAuthService, SiteRevalidationService],
})
export class CommonModule {}
