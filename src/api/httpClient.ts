export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const apiBaseUrl = configuredBaseUrl.replace(/\/+$/, '');

let inMemoryCsrfToken: string | null = null;
let pendingRefreshPromise: Promise<boolean> | null = null;

export function setCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

function readCookieValue(name: string): string | null {
  const escaped = name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function getActiveCsrfToken(): string | null {
  return inMemoryCsrfToken ?? readCookieValue('gtc_csrf');
}

function buildUrl(path: string): string {
  return `${apiBaseUrl}${path}`;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  skipAuthRefresh?: boolean;
  includeCsrf?: boolean;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const parsed = (await response.json()) as { code?: string; message?: string };
    return new ApiError(
      response.status,
      parsed.code ?? 'RequestFailed',
      parsed.message ?? `Request failed with status ${response.status}.`,
    );
  } catch {
    return new ApiError(response.status, 'RequestFailed', `Request failed with status ${response.status}.`);
  }
}

async function attemptSilentRefresh(): Promise<boolean> {
  if (pendingRefreshPromise) {
    return pendingRefreshPromise;
  }

  pendingRefreshPromise = (async () => {
    try {
      const headers = new Headers();
      const csrf = getActiveCsrfToken();
      if (csrf) {
        headers.set('X-CSRF-Token', csrf);
      }

      const response = await fetch(buildUrl('/api/auth/refresh'), {
        method: 'POST',
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        return false;
      }

      const data = (await response.json()) as { csrfToken?: string };
      if (data.csrfToken) {
        setCsrfToken(data.csrfToken);
      }
      return true;
    } catch {
      return false;
    } finally {
      pendingRefreshPromise = null;
    }
  })();

  return pendingRefreshPromise;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const isStateChanging = method !== 'GET';
  const headers = new Headers();

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if ((options.includeCsrf ?? isStateChanging)) {
    const csrf = getActiveCsrfToken();
    if (csrf) {
      headers.set('X-CSRF-Token', csrf);
    }
  }

  const response = await fetch(buildUrl(path), {
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401 && !options.skipAuthRefresh && !path.startsWith('/api/auth/')) {
    const refreshed = await attemptSilentRefresh();
    if (refreshed) {
      return apiRequest<T>(path, { ...options, skipAuthRefresh: true });
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
