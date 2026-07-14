import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '../../../generated/prisma';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { SearchMessagesQueryDto } from './dto/search-messages-query.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { MessagingGateway } from './messaging.gateway';
import { MessagingService } from './messaging.service';

@Controller('admin/messaging/conversations')
@Roles(Role.SUPER_ADMIN)
export class AdminMessagingController {
  constructor(
    private readonly messagingService: MessagingService,
    private readonly gateway: MessagingGateway,
  ) {}

  @Get()
  list(@CurrentUser() admin: AccessTokenPayload) {
    return this.messagingService.listConversationsForAdmin(admin.sub);
  }

  @Get(':id/messages')
  getMessages(
    @Param('id') id: string,
    @Query() query: SearchMessagesQueryDto,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    return this.messagingService.listMessages(
      id,
      { id: admin.sub, role: admin.role },
      query,
    );
  }

  @Post(':id/messages')
  async sendMessage(
    @Param('id') id: string,
    @Body() dto: SendMessageDto,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    const message = await this.messagingService.sendMessage(
      id,
      { id: admin.sub, role: admin.role },
      dto,
    );
    this.gateway.broadcastNewMessage(id, message);
    return message;
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  async markRead(
    @Param('id') id: string,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    const read = await this.messagingService.markRead(id, {
      id: admin.sub,
      role: admin.role,
    });
    this.gateway.broadcastReadReceipt(id, admin.sub, read.lastReadAt);
    return read;
  }
}
