import { supabase } from './supabase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL!;

// A request that's still 401 after a refresh attempt means the session is genuinely dead
// (refresh token itself invalid/expired, or the backend restarted and no longer recognizes
// it) — not something a retry fixes. Force back to /login instead of leaving the app stuck
// on a screen that will keep failing every call.
function forceReauth() {
  if (typeof window === 'undefined') return;
  supabase.auth.signOut().finally(() => {
    if (!window.location.pathname.startsWith('/login')) {
      window.location.href = '/login';
    }
  });
}

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseBody(res: Response) {
  if (res.status === 204) return null;

  const body = await res.json().catch(() => null);

  if (!res.ok || body?.error) {
    const code = body?.error?.code ?? 'UNKNOWN_ERROR';
    const message = body?.error?.message ?? `Request failed with status ${res.status}`;
    throw new ApiError(res.status, code, message);
  }

  return body;
}

async function parseResponse(res: Response) {
  const body = await parseBody(res);
  return body?.data ?? body;
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const authHeader = await getAuthHeader();
  const url = `${API_BASE_URL}${path}`;

  const isJsonBody = options.body !== undefined && !(options.body instanceof FormData);

  const doFetch = (headers: Record<string, string>) =>
    fetch(url, {
      ...options,
      headers: {
        ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
        ...(options.headers as Record<string, string> | undefined),
      },
      body: isJsonBody ? JSON.stringify(options.body) : (options.body as BodyInit | undefined),
    });

  let res = await doFetch(authHeader);

  if (res.status === 401) {
    const { data, error } = await supabase.auth.refreshSession();
    if (!error && data.session) {
      res = await doFetch({ Authorization: `Bearer ${data.session.access_token}` });
    }
    if (res.status === 401) forceReauth();
  }

  return parseResponse(res) as Promise<T>;
}

// Like apiFetch, but returns the full response envelope (data + nextCursor/totalCount/etc)
// instead of unwrapping to just `.data` — needed for cursor-paginated list endpoints where
// the sibling fields matter.
export async function apiFetchEnvelope<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const authHeader = await getAuthHeader();
  const url = `${API_BASE_URL}${path}`;

  const isJsonBody = options.body !== undefined && !(options.body instanceof FormData);

  const doFetch = (headers: Record<string, string>) =>
    fetch(url, {
      ...options,
      headers: {
        ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
        ...(options.headers as Record<string, string> | undefined),
      },
      body: isJsonBody ? JSON.stringify(options.body) : (options.body as BodyInit | undefined),
    });

  let res = await doFetch(authHeader);

  if (res.status === 401) {
    const { data, error } = await supabase.auth.refreshSession();
    if (!error && data.session) {
      res = await doFetch({ Authorization: `Bearer ${data.session.access_token}` });
    }
    if (res.status === 401) forceReauth();
  }

  return parseBody(res) as Promise<T>;
}
