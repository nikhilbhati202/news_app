import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { CommonModule } from '../../common/common.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { SameOriginGuard } from './guards/same-origin.guard';
import { PasswordResetTokenRepository } from './repositories/password-reset-token.repository';
import { RefreshTokenRepository } from './repositories/refresh-token.repository';
import { TokenService } from './token.service';

@Module({
  imports: [
    JwtModule.register({}),
    CommonModule,
    AuditLogModule,
    UsersModule,
    NotificationsModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    RefreshTokenRepository,
    PasswordResetTokenRepository,
    // Global registration lives in AppModule so guard execution order
    // (Throttler -> SameOrigin -> JwtAuth -> Roles) is declared in one place.
    JwtAuthGuard,
    RolesGuard,
    SameOriginGuard,
  ],
  // JwtModule is re-exported so AppModule (which registers the global guard
  // chain) can resolve JwtService when instantiating JwtAuthGuard.
  exports: [
    JwtModule,
    TokenService,
    AuthService,
    JwtAuthGuard,
    RolesGuard,
    SameOriginGuard,
  ],
})
export class AuthModule {}
