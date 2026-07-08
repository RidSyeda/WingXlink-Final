import { db } from '../db.js'
import { newId } from '../lib/ids.js'

interface CompanyRow {
  id: string
  name: string
  created_at: string
}

function serializeCompany(row: CompanyRow) {
  return { id: row.id, name: row.name }
}

export function getAllCompanies() {
  const rows = db.prepare('SELECT * FROM companies ORDER BY name ASC').all() as CompanyRow[]
  return rows.map(serializeCompany)
}

export function getCompanyById(id: string) {
  const row = db.prepare('SELECT * FROM companies WHERE id = ?').get(id) as CompanyRow | undefined
  return row ? serializeCompany(row) : undefined
}

function getCompanyByNameCI(name: string) {
  const row = db.prepare('SELECT * FROM companies WHERE lower(name) = lower(?)').get(name) as CompanyRow | undefined
  return row ? serializeCompany(row) : undefined
}

function createCompany(name: string) {
  const id = newId('co')
  db.prepare('INSERT INTO companies (id, name) VALUES (?, ?)').run(id, name)
  return getCompanyById(id)!
}

export function resolveOrCreateCompany(input: { companyId?: string; companyName?: string }): { id: string; name: string } | { error: string } {
  if (input.companyId) {
    const company = getCompanyById(input.companyId)
    if (!company) return { error: 'Selected company was not found' }
    return company
  }

  const trimmed = input.companyName?.trim()
  if (trimmed) {
    return getCompanyByNameCI(trimmed) ?? createCompany(trimmed)
  }

  return { error: 'companyId or companyName is required' }
}
