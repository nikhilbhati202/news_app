export interface Reporter {
  id: string;
  email: string;
  isActive: boolean;
  mustChangePassword: boolean;
  profileData: { displayName?: string; bio?: string } & Record<string, unknown>;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProvisionReporterResult {
  reporter: Reporter;
  onboardingToken: string;
}
