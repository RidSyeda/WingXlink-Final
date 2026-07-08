// Thin fetch wrapper shared by every store. Same-origin requests only — the
// Vite dev server proxies /api and /uploads to the Express backend, and in
// production both are served from the same origin, so no base URL is needed.
//
// The session token lives in sessionStorage (not a cookie or localStorage) so
// that each browser tab holds its own independent session — logging in as a
// different user in one tab never clobbers another tab's session, since
// sessionStorage is scoped per top-level browsing context, not per origin.

const TOKEN_KEY = 'wingx_token'

let token: string | null = sessionStorage.getItem(TOKEN_KEY)

function setToken(next: string | null) {
  token = next
  if (next) sessionStorage.setItem(TOKEN_KEY, next)
  else sessionStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function authHeaders(): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function handle(res: Response) {
  const freshToken = res.headers.get('X-Auth-Token')
  if (freshToken) setToken(freshToken)

  if (res.status === 204) return null
  const isJson = res.headers.get('content-type')?.includes('application/json')
  const body = isJson ? await res.json().catch(() => null) : null
  if (!res.ok) {
    const message = (body && typeof body === 'object' && 'error' in body ? (body as { error: string }).error : undefined) ?? res.statusText
    throw new ApiError(message, res.status)
  }
  return body
}

async function send(method: string, path: string, body?: unknown) {
  const res = await fetch(path, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...authHeaders(),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return handle(res)
}

async function upload(method: string, path: string, formData: FormData) {
  const res = await fetch(path, { method, headers: authHeaders(), body: formData })
  return handle(res)
}

export const api = {
  get: (path: string) => send('GET', path),
  post: (path: string, body?: unknown) => send('POST', path, body),
  patch: (path: string, body?: unknown) => send('PATCH', path, body),
  delete: (path: string, body?: unknown) => send('DELETE', path, body),
  upload: (method: 'POST' | 'PATCH', path: string, formData: FormData) => upload(method, path, formData),
  clearToken: () => setToken(null),
}
