import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService, LoginResult, RequestMeta } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { MfaEnableDto, MfaVerifyDto } from './dto/mfa.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import type { AccessTokenPayload } from './interfaces/jwt-payload.interface';
import { TokenService } from './token.service';

const AUTH_THROTTLE = { default: { limit: 10, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @Throttle(AUTH_THROTTLE)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService
      .login(dto.email, dto.password, Boolean(dto.rememberMe), requestMeta(req))
      .then((result) => this.respondWithResult(result, res));
  }

  @Public()
  @Throttle(AUTH_THROTTLE)
  @Post('login/mfa')
  @HttpCode(HttpStatus.OK)
  loginMfa(
    @Body() dto: MfaVerifyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService
      .completeMfaLogin(dto.challengeToken, dto.code, requestMeta(req))
      .then((result) => this.respondWithResult(result, res));
  }

  @Public()
  @Throttle(AUTH_THROTTLE)
  @Post('mfa/enable')
  @HttpCode(HttpStatus.OK)
  mfaEnable(
    @Body() dto: MfaEnableDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService
      .enableMfa(dto.setupToken, dto.code, requestMeta(req))
      .then((result) => this.respondWithResult(result, res));
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const raw = req.cookies?.[this.tokenService.refreshCookieName] as
      string | undefined;
    if (!raw) {
      throw new UnauthorizedException('No active session.');
    }
    const result = await this.authService.refresh(raw, requestMeta(req));
    return this.respondWithResult(result, res);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const raw = req.cookies?.[this.tokenService.refreshCookieName] as
      string | undefined;
    await this.authService.logout(raw);
    res.clearCookie(
      this.tokenService.accessCookieName,
      this.tokenService.clearCookieOptions(),
    );
    res.clearCookie(
      this.tokenService.refreshCookieName,
      this.tokenService.clearRefreshCookieOptions(),
    );
    return { message: 'Logged out.' };
  }

  @Get('me')
  me(@CurrentUser() user: AccessTokenPayload) {
    return this.authService.getPublicProfile(user.sub);
  }

  @Public()
  @Throttle(AUTH_THROTTLE)
  @Post('forgot-password')
  @HttpCode(HttpStatus.ACCEPTED)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.authService.forgotPassword(dto.email);
    return {
      message:
        'If an account exists for this email, password reset instructions have been sent.',
    };
  }

  @Public()
  @Throttle(AUTH_THROTTLE)
  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.authService.resetPassword(dto.token, dto.newPassword);
    return { message: 'Password has been reset. Please log in.' };
  }

  @Throttle(AUTH_THROTTLE)
  @Post('change-password')
  async changePassword(
    @CurrentUser() user: AccessTokenPayload,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.changePassword(
      user.sub,
      dto.currentPassword,
      dto.newPassword,
    );
    res.clearCookie(
      this.tokenService.accessCookieName,
      this.tokenService.clearCookieOptions(),
    );
    res.clearCookie(
      this.tokenService.refreshCookieName,
      this.tokenService.clearRefreshCookieOptions(),
    );
    return { message: 'Password changed. Please log in again.' };
  }

  private respondWithResult(result: LoginResult, res: Response) {
    if (result.kind === 'session') {
      res.cookie(
        this.tokenService.accessCookieName,
        result.session.accessToken,
        this.tokenService.accessCookieOptions(),
      );
      res.cookie(
        this.tokenService.refreshCookieName,
        result.session.refreshToken,
        this.tokenService.refreshCookieOptions(result.session.rememberMe),
      );
      return { status: 'authenticated' as const, user: result.user };
    }

    if (result.kind === 'mfa_required') {
      return {
        status: 'mfa_required' as const,
        challengeToken: result.challengeToken,
      };
    }

    return {
      status: 'mfa_setup_required' as const,
      setupToken: result.setupToken,
      qrCodeDataUrl: result.qrCodeDataUrl,
      secret: result.secret,
    };
  }
}

function requestMeta(req: Request): RequestMeta {
  return { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
}
