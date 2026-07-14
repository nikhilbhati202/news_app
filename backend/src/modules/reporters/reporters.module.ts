import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from '../users/users.module';
import { ReportersController } from './reporters.controller';
import { ReportersService } from './reporters.service';

@Module({
  imports: [
    CommonModule,
    AuditLogModule,
    AuthModule,
    UsersModule,
    NotificationsModule,
  ],
  controllers: [ReportersController],
  providers: [ReportersService],
})
export class ReportersModule {}
