import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { MfaEnableDto, MfaVerifyDto } from './dto/mfa.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import type { AccessTokenPayload } from './interfaces/jwt-payload.interface';
import { TokenService } from './token.service';
export declare class AuthController {
    private readonly authService;
    private readonly tokenService;
    constructor(authService: AuthService, tokenService: TokenService);
    login(dto: LoginDto, req: Request, res: Response): Promise<{
        status: "authenticated";
        user: import("./auth.service").PublicUser;
        challengeToken?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_required";
        challengeToken: string;
        user?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_setup_required";
        setupToken: string;
        qrCodeDataUrl: string;
        secret: string;
        user?: undefined;
        challengeToken?: undefined;
    }>;
    loginMfa(dto: MfaVerifyDto, req: Request, res: Response): Promise<{
        status: "authenticated";
        user: import("./auth.service").PublicUser;
        challengeToken?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_required";
        challengeToken: string;
        user?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_setup_required";
        setupToken: string;
        qrCodeDataUrl: string;
        secret: string;
        user?: undefined;
        challengeToken?: undefined;
    }>;
    mfaEnable(dto: MfaEnableDto, req: Request, res: Response): Promise<{
        status: "authenticated";
        user: import("./auth.service").PublicUser;
        challengeToken?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_required";
        challengeToken: string;
        user?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_setup_required";
        setupToken: string;
        qrCodeDataUrl: string;
        secret: string;
        user?: undefined;
        challengeToken?: undefined;
    }>;
    refresh(req: Request, res: Response): Promise<{
        status: "authenticated";
        user: import("./auth.service").PublicUser;
        challengeToken?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_required";
        challengeToken: string;
        user?: undefined;
        setupToken?: undefined;
        qrCodeDataUrl?: undefined;
        secret?: undefined;
    } | {
        status: "mfa_setup_required";
        setupToken: string;
        qrCodeDataUrl: string;
        secret: string;
        user?: undefined;
        challengeToken?: undefined;
    }>;
    logout(req: Request, res: Response): Promise<{
        message: string;
    }>;
    me(user: AccessTokenPayload): Promise<import("./auth.service").PublicUser>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    changePassword(user: AccessTokenPayload, dto: ChangePasswordDto, res: Response): Promise<{
        message: string;
    }>;
    private respondWithResult;
}
