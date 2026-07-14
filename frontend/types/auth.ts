export type Role = "SUPER_ADMIN" | "NEWS_REPORTER";

export interface PublicUser {
  id: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
  mfaEnabled: boolean;
}

export type LoginResponse =
  | { status: "authenticated"; user: PublicUser }
  | { status: "mfa_required"; challengeToken: string }
  | {
      status: "mfa_setup_required";
      setupToken: string;
      qrCodeDataUrl: string;
      secret: string;
    };
