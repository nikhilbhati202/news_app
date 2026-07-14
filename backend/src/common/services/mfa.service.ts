import { Injectable } from '@nestjs/common';
import { generateSecret, generateURI, verify } from 'otplib';
import * as QRCode from 'qrcode';

const ISSUER = 'News Platform';

@Injectable()
export class MfaService {
  generateSecret(): string {
    return generateSecret();
  }

  async generateQrCodeDataUrl(email: string, secret: string): Promise<string> {
    const uri = generateURI({ issuer: ISSUER, label: email, secret });
    return QRCode.toDataURL(uri);
  }

  async verifyToken(secret: string, token: string): Promise<boolean> {
    const result = await verify({ secret, token });
    return result.valid;
  }
}
