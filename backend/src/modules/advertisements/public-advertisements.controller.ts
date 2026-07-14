import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { Public } from '../auth/decorators/public.decorator';
import { AdvertisementsService } from './advertisements.service';
import { PlacementQueryDto } from './dto/placement-query.dto';
import { RecordInteractionDto } from './dto/record-interaction.dto';

const VISITOR_COOKIE = 'visitor_id';
const VISITOR_COOKIE_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

@Controller('public/advertisements')
@Public()
export class PublicAdvertisementsController {
  constructor(
    private readonly advertisementsService: AdvertisementsService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  getEligible(
    @Query() query: PlacementQueryDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const visitorId = this.resolveVisitorId(req, res);
    return this.advertisementsService.getEligibleForPlacement(
      query.placement,
      visitorId,
    );
  }

  @Patch(':id/interact')
  recordInteraction(
    @Param('id') id: string,
    @Body() dto: RecordInteractionDto,
  ) {
    return this.advertisementsService.recordInteraction(id, dto.type);
  }

  /** Anonymous, non-identifying visitor id used only for the BR-4 popup frequency cap. */
  private resolveVisitorId(req: Request, res: Response): string {
    const existing = req.cookies?.[VISITOR_COOKIE] as string | undefined;
    if (existing) {
      return existing;
    }

    const visitorId = randomUUID();
    res.cookie(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      secure: this.config.get<string>('NODE_ENV') === 'production',
      sameSite: 'lax',
      maxAge: VISITOR_COOKIE_MAX_AGE_MS,
    });
    return visitorId;
  }
}
