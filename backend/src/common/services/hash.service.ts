import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';

const SALT_ROUNDS = 12;

@Injectable()
export class HashService {
  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, SALT_ROUNDS);
  }

  compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  /** Generates a URL-safe opaque token for refresh/reset flows and its SHA-256 digest for storage. */
  generateOpaqueToken(): { token: string; tokenHash: string } {
    const token = randomBytes(32).toString('base64url');
    return { token, tokenHash: this.sha256(token) };
  }

  sha256(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
