import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { DATA_DIR, DB_PATH } from './env.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

fs.mkdirSync(DATA_DIR, { recursive: true })

// node:sqlite's TS types are far stricter than better-sqlite3's (SQLOutputValue /
// SQLInputValue unions instead of `any`), which would force `as unknown as Row[]`
// casts and typed params objects at every call site across every repo. We loosen
// the type once, here, to a permissive shape that matches how this codebase's
// repos are written (get/all return `any`, run accepts any plain params object).
interface AnyStatement {
  get(...params: unknown[]): any
  all(...params: unknown[]): any[]
  run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint }
}
interface AnyDatabase {
  exec(sql: string): void
  prepare(sql: string): AnyStatement
}

const raw = new DatabaseSync(DB_PATH)
raw.exec('PRAGMA journal_mode = WAL')
raw.exec('PRAGMA foreign_keys = ON')

export const db = raw as unknown as AnyDatabase

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8')
db.exec(schema)
