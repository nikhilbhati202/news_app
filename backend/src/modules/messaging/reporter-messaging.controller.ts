import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { SearchMessagesQueryDto } from './dto/search-messages-query.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagingGateway } from './messaging.gateway';
import { MessagingService } from './messaging.service';

@Controller('messaging/my-conversation')
export class ReporterMessagingController {
  constructor(
    private readonly messagingService: MessagingService,
    private readonly gateway: MessagingGateway,
  ) {}

  @Get()
  async getConversation(@CurrentUser() user: AccessTokenPayload) {
    const conversation =
      await this.messagingService.getOrCreateConversationForReporter(user.sub);
    return this.messagingService.getConversationOrThrow(conversation.id, {
      id: user.sub,
      role: user.role,
    });
  }

  @Get('messages')
  async getMessages(
    @Query() query: SearchMessagesQueryDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    const conversation =
      await this.messagingService.getOrCreateConversationForReporter(user.sub);
    return this.messagingService.listMessages(
      conversation.id,
      { id: user.sub, role: user.role },
      query,
    );
  }

  @Post('messages')
  async sendMessage(
    @Body() dto: SendMessageDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    const conversation =
      await this.messagingService.getOrCreateConversationForReporter(user.sub);
    const message = await this.messagingService.sendMessage(
      conversation.id,
      { id: user.sub, role: user.role },
      dto,
    );
    this.gateway.broadcastNewMessage(conversation.id, message);
    return message;
  }

  @Patch('read')
  @HttpCode(HttpStatus.OK)
  async markRead(@CurrentUser() user: AccessTokenPayload) {
    const conversation =
      await this.messagingService.getOrCreateConversationForReporter(user.sub);
    const read = await this.messagingService.markRead(conversation.id, {
      id: user.sub,
      role: user.role,
    });
    this.gateway.broadcastReadReceipt(
      conversation.id,
      user.sub,
      read.lastReadAt,
    );
    return read;
  }
}
