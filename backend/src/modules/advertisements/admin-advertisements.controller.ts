import {
  Body,
  Controller,
  Delete,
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
import { AdvertisementsService } from './advertisements.service';
import { CreateAdvertisementDto } from './dto/create-advertisement.dto';
import { ListAdvertisementsQueryDto } from './dto/list-advertisements-query.dto';
import { UpdateAdvertisementDto } from './dto/update-advertisement.dto';

@Controller('admin/advertisements')
@Roles(Role.SUPER_ADMIN)
export class AdminAdvertisementsController {
  constructor(private readonly advertisementsService: AdvertisementsService) {}

  @Post()
  create(
    @Body() dto: CreateAdvertisementDto,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    return this.advertisementsService.create(dto, admin.sub);
  }

  @Get()
  list(@Query() query: ListAdvertisementsQueryDto) {
    return this.advertisementsService.list(query);
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.advertisementsService.getById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAdvertisementDto,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    return this.advertisementsService.update(id, dto, admin.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('id') id: string,
    @CurrentUser() admin: AccessTokenPayload,
  ) {
    await this.advertisementsService.remove(id, admin.sub);
    return { message: 'Advertisement deleted.' };
  }
}
