import { ApiResponse, LoginResponse } from "./types";

const DEFAULT_API_BASE = "http://localhost:8080/api/v1";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || DEFAULT_API_BASE;

export const TOKEN_STORAGE_KEY = "vinfast_access_token";
export const REFRESH_STORAGE_KEY = "vinfast_refresh_token";
export const USER_STORAGE_KEY = "vinfast_user";

export class ApiError extends Error {
  status: number;
  errorCode?: string;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function isJwtExpired(token: string | null | undefined, skewSeconds = 30): boolean {
  if (!token) return true;
  const parts = token.split(".");
  if (parts.length !== 3) return true;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof json.exp !== "number") return false;
    return json.exp <= Math.floor(Date.now() / 1000) + skewSeconds;
  } catch {
    return true;
  }
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_STORAGE_KEY);
}

export function saveAuthSession(session: LoginResponse) {
  if (typeof window === "undefined") return;
  const token = session.accessToken || session.token || "";
  if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  if (session.refreshToken) window.localStorage.setItem(REFRESH_STORAGE_KEY, session.refreshToken);
  if (session.user) window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(REFRESH_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) {
          clearAuthSession();
          return null;
        }
        const json = (await res.json()) as ApiResponse<LoginResponse>;
        if (!json?.success || !json.data) {
          clearAuthSession();
          return null;
        }
        saveAuthSession(json.data);
        return json.data.accessToken || json.data.token || null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  retryOn401?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { skipAuth = false, retryOn401 = true, headers, ...rest } = options;
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const mergedHeaders = new Headers(headers);
  if (!(rest.body instanceof FormData) && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      mergedHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(url, {
    ...rest,
    headers: mergedHeaders,
  });

  if (res.status === 401 && !skipAuth && retryOn401) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      mergedHeaders.set("Authorization", `Bearer ${newToken}`);
      return apiRequest<T>(path, { ...options, retryOn401: false, headers: mergedHeaders });
    }
  }

  let payload: unknown = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await res.json().catch(() => null);
  } else {
    payload = await res.text().catch(() => null);
  }

  if (!res.ok) {
    const obj = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;
    const msg =
      (obj?.message as string) ||
      (obj?.error as string) ||
      `HTTP ${res.status}`;
    throw new ApiError(msg, res.status, obj?.errorCode as string | undefined);
  }

  // Unwrap ApiResponse<T> automatically when present
  if (
    payload &&
    typeof payload === "object" &&
    "success" in payload &&
    "data" in payload
  ) {
    const apiRes = payload as ApiResponse<T>;
    if (!apiRes.success) {
      throw new ApiError(apiRes.message || "Request failed", res.status, apiRes.errorCode);
    }
    return apiRes.data;
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, {
      ...options,
      method: "PUT",
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, {
      ...options,
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
