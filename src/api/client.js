// Central API client for the Travellingo backend (admin app).
// Mirrors the main Travellingo frontend client, with admin-scoped token keys so
// the admin session is independent of a user session in the same browser.

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1';

const ACCESS_KEY = 'tg_admin_access';
const REFRESH_KEY = 'tg_admin_refresh';

export const tokenStore = {
  get access() {
    return localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set({ access_token, refresh_token }) {
    if (access_token) localStorage.setItem(ACCESS_KEY, access_token);
    if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// A thrown error carries .status and .data (the parsed JSON body) for the UI.
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function rawRequest(method, path, { body, auth = true, headers = {} } = {}) {
  const h = { 'Content-Type': 'application/json', ...headers };
  if (auth && tokenStore.access) {
    h['Authorization'] = `Bearer ${tokenStore.access}`;
  }
  const res = await fetch(BASE_URL + path, {
    method,
    headers: h,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const msg = (data && data.error) || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, data);
  }
  return data;
}

// Single in-flight refresh shared across concurrent 401s.
let refreshing = null;
function refreshTokens() {
  if (!tokenStore.refresh) return Promise.resolve(false);
  if (!refreshing) {
    refreshing = rawRequest('POST', '/auth/refresh', {
      body: { refresh_token: tokenStore.refresh },
      auth: false,
    })
      .then((d) => {
        tokenStore.set(d);
        return true;
      })
      .catch(() => {
        tokenStore.clear();
        return false;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

export async function request(method, path, opts = {}) {
  try {
    return await rawRequest(method, path, opts);
  } catch (err) {
    const canRefresh =
      err instanceof ApiError &&
      err.status === 401 &&
      opts.auth !== false &&
      tokenStore.refresh;
    if (canRefresh) {
      const ok = await refreshTokens();
      if (ok) return rawRequest(method, path, opts); // retry once
      window.dispatchEvent(new Event('tg:admin-logout'));
    }
    throw err;
  }
}

export const api = {
  get: (path, opts) => request('GET', path, opts),
  post: (path, body, opts) => request('POST', path, { ...opts, body }),
  patch: (path, body, opts) => request('PATCH', path, { ...opts, body }),
  put: (path, body, opts) => request('PUT', path, { ...opts, body }),
  del: (path, opts) => request('DELETE', path, opts),
};
