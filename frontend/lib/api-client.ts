// Server Components run inside the Next.js container and must reach the backend
// via its Docker service name; browsers resolve NEXT_PUBLIC_API_URL from the host
// machine instead, so the two can legitimately point at different addresses.
const API_BASE_URL =
  typeof window === "undefined"
    ? (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1")
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1");

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface StandardSuccess<T> {
  success: true;
  data: T;
}

interface StandardError {
  success: false;
  error: { code: string; message: string; timestamp: string };
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    credentials: "include",
  });

  const body: StandardSuccess<T> | StandardError = await response.json();

  if (!response.ok || !body.success) {
    const errorBody = body as StandardError;
    throw new ApiError(
      errorBody.error?.message ?? "Request failed",
      response.status,
      errorBody.error?.code ?? "UNKNOWN_ERROR",
    );
  }

  return body.data;
}
