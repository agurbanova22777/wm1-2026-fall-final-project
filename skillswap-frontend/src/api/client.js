const API_BASE = 'http://127.0.0.1:3001/api';

export async function apiRequest(path, { method = 'GET', userId, body, signal } = {}) {
  const headers = {};
  if (userId) headers['X-User-Id'] = userId;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const message = payload?.error?.message || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.code = payload?.error?.code;
    throw error;
  }
  return payload;
}

export async function fetchAllPages(path, { userId, limit = 100 } = {}) {
  const sep = path.includes('?') ? '&' : '?';
  let page = 1;
  const all = [];

  while (true) {
    const res = await apiRequest(`${path}${sep}page=${page}&limit=${limit}`, { userId });
    all.push(...(res.data || []));
    if (!res.pagination?.hasNextPage) break;
    page += 1;
  }
  return all;
}

export function formatAZN(qepik) {
  if (typeof qepik !== 'number') return '0.00 AZN';
  return `${(qepik / 100).toFixed(2)} AZN`;
}
