export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || 'Something went wrong. Try again.');
    this.status = status;
    this.fields = body?.fields ?? {};
  }
}

// A sleeping Render server can need about a minute for its first answer.
const TIMEOUT = 90_000;

export async function request(path, { method = 'GET', body, token } = {}) {
  if (!API_URL) {
    throw new ApiError(0, { message: 'The website is not connected to its server yet. Set VITE_API_URL and deploy again.' });
  }

  const isFile = body instanceof FormData;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isFile) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      body: body && !isFile ? JSON.stringify(body) : body,
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch {
    throw new ApiError(0, { message: 'Could not reach the server. Check your connection and try again.' });
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

/** Files stored by the API come back as /api/... paths; everything else is already complete. */
export const assetUrl = (url) => (url?.startsWith('/api/') ? `${API_URL}${url}` : url);
