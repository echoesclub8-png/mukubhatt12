// In-memory session token storage (never written to localStorage for stronger security).
let clientToken: string | null = null;
let adminToken: string | null = null;

export function setClientToken(token: string | null) {
  clientToken = token;
}

export function getClientToken() {
  return clientToken;
}

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export function getAdminToken() {
  return adminToken;
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit & { auth?: 'client' | 'admin' } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = options.auth === 'admin' ? adminToken : options.auth === 'client' ? clientToken : null;
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
