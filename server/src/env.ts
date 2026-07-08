import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const PORT = Number(process.env.PORT) || 4000

const FALLBACK_JWT_SECRET = 'wingxlink-dev-secret-change-me'
export const JWT_SECRET = process.env.JWT_SECRET || FALLBACK_JWT_SECRET
if (process.env.NODE_ENV === 'production' && JWT_SECRET === FALLBACK_JWT_SECRET) {
  // eslint-disable-next-line no-console
  console.warn('WARNING: JWT_SECRET is not set — using the insecure dev default in production. Set a real JWT_SECRET env var.')
}

// Overridable so a deploy can point these at a mounted persistent volume
// (e.g. Railway) instead of the default paths alongside the server package.
export const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data')
export const DB_PATH = path.join(DATA_DIR, 'wingxlink.sqlite3')
export const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, '..', 'uploads')

// The built frontend (vite build output) gets copied here in the production
// Docker image; left absent in local dev, where Vite's own dev server proxies
// /api and /uploads instead.
export const CLIENT_DIST_DIR = process.env.CLIENT_DIST_DIR || path.join(__dirname, '..', 'public')
