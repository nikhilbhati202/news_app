import { Role } from '../../../../generated/prisma';
export interface AccessTokenPayload {
    sub: string;
    email: string;
    role: Role;
    type: 'access';
}
export interface MfaChallengePayload {
    sub: string;
    type: 'mfa_challenge';
    rememberMe: boolean;
}
