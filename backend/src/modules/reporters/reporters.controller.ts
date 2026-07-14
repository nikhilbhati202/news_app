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
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { Role } from '../../../generated/prisma';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ListReportersQueryDto } from './dto/list-reporters-query.dto';
import { ProvisionReporterDto } from './dto/provision-reporter.dto';
import { UpdateReporterStatusDto } from './dto/update-reporter-status.dto';
import { ReportersService } from './reporters.service';

@Controller('admin/reporters')
@Roles(Role.SUPER_ADMIN)
export class ReportersController {
  constructor(private readonly reportersService: ReportersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  provision(
    @Body() dto: ProvisionReporterDto,
    @CurrentUser() admin: AccessTokenPayload,
    @Req() req: Request,
  ) {
    return this.reportersService.provision(dto, admin.sub, req.ip);
  }

  @Get()
  list(@Query() query: ListReportersQueryDto) {
    return this.reportersService.list(query);
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.reportersService.getById(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReporterStatusDto,
    @CurrentUser() admin: AccessTokenPayload,
    @Req() req: Request,
  ) {
    return this.reportersService.updateStatus(
      id,
      dto.isActive,
      admin.sub,
      req.ip,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('id') id: string,
    @CurrentUser() admin: AccessTokenPayload,
    @Req() req: Request,
  ) {
    await this.reportersService.remove(id, admin.sub, req.ip);
    return { message: 'Reporter deleted.' };
  }
}
