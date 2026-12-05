/**
 * Single HTTP entry point for the app.
 * - Reads the base URL from VITE_API_BASE_URL
 * - Attaches the bearer token (see setAuthToken) to every request
 * - Throws ApiError with a readable message on non-2xx responses
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(/\/$/, "");
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";

let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function request<T>(
  path: string,
  options: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; signal?: AbortSignal; query?: Record<string, string | number | undefined> } = {},
): Promise<T> {
  const url = new URL(API_BASE_URL + path, window.location.origin);
  Object.entries(options.query ?? {}).forEach(([k, v]) => v !== undefined && v !== "" && url.searchParams.set(k, String(v)));

  const isForm = typeof FormData !== "undefined" && options.body instanceof FormData;
  const res = await fetch(url.toString(), {
    method: options.method ?? "GET",
    signal: options.signal,
    headers: {
      Accept: "application/json",
      ...(isForm || options.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: options.body === undefined ? undefined : isForm ? (options.body as FormData) : JSON.stringify(options.body),
  });

  if (!res.ok) {
    let message = res.statusText || "Request failed";
    try {
      const j = await res.json();
      message = j.message ?? j.error ?? message;
    } catch {
      /* ignore non-JSON error bodies */
    }
    throw new ApiError(message, res.status);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

/** Simulated latency so loading states are visible while running on sample data. */
export const delay = <T,>(value: T, ms = 450): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
