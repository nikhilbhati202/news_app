import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AdminMessagingController } from './admin-messaging.controller';
import { ConversationsRepository } from './conversations.repository';
import { MessagesRepository } from './messages.repository';
import { MessagingGateway } from './messaging.gateway';
import { MessagingService } from './messaging.service';
import { ReporterMessagingController } from './reporter-messaging.controller';

@Module({
  imports: [CommonModule, NotificationsModule],
  controllers: [ReporterMessagingController, AdminMessagingController],
  providers: [
    ConversationsRepository,
    MessagesRepository,
    MessagingService,
    MessagingGateway,
  ],
})
export class MessagingModule {}
