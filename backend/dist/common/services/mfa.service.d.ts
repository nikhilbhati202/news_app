export declare class MfaService {
    generateSecret(): string;
    generateQrCodeDataUrl(email: string, secret: string): Promise<string>;
    verifyToken(secret: string, token: string): Promise<boolean>;
}
