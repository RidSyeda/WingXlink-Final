import { db } from '../db.js'
import { newId } from '../lib/ids.js'

interface PitchedProjectRow {
  id: string
  title: string
  description: string
  funding_request: string
  attachment: string | null
  creator_id: string
  created_at: string
  interested_count: number
  funded_amount: number
  category: string
}

function serializePitchedProject(row: PitchedProjectRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    fundingRequest: row.funding_request,
    attachment: row.attachment ? JSON.parse(row.attachment) : undefined,
    creatorId: row.creator_id,
    createdAt: row.created_at,
    interestedCount: row.interested_count,
    fundedAmount: row.funded_amount,
    category: row.category,
  }
}

export function getAllPitchedProjects() {
  const rows = db.prepare('SELECT * FROM pitched_projects ORDER BY created_at DESC').all() as PitchedProjectRow[]
  return rows.map(serializePitchedProject)
}

export function getPitchedProjectById(id: string) {
  const row = db.prepare('SELECT * FROM pitched_projects WHERE id = ?').get(id) as PitchedProjectRow | undefined
  return row ? serializePitchedProject(row) : undefined
}

export function getPitchedProjectsByCreator(creatorId: string) {
  const rows = db.prepare('SELECT * FROM pitched_projects WHERE creator_id = ? ORDER BY created_at DESC').all(creatorId) as PitchedProjectRow[]
  return rows.map(serializePitchedProject)
}

export interface PitchedProjectInput {
  title: string
  description: string
  fundingRequest: string
  category: string
  attachment?: { name: string; url: string }
}

export function createPitchedProject(creatorId: string, input: PitchedProjectInput) {
  const id = newId('pp')
  db.prepare(
    `INSERT INTO pitched_projects (id, title, description, funding_request, attachment, creator_id, category)
     VALUES (@id, @title, @description, @fundingRequest, @attachment, @creatorId, @category)`,
  ).run({
    id,
    title: input.title,
    description: input.description,
    fundingRequest: input.fundingRequest,
    attachment: input.attachment ? JSON.stringify(input.attachment) : null,
    creatorId,
    category: input.category,
  })
  return getPitchedProjectById(id)!
}

export function updatePitchedProject(id: string, patch: Record<string, unknown>) {
  const columnMap: Record<string, string> = {
    title: 'title',
    description: 'description',
    fundingRequest: 'funding_request',
    category: 'category',
  }
  const sets: string[] = []
  const params: Record<string, unknown> = { id }

  for (const [key, value] of Object.entries(patch)) {
    if (key === 'attachment') {
      sets.push('attachment = @attachment')
      params.attachment = value ? JSON.stringify(value) : null
    } else if (columnMap[key]) {
      sets.push(`${columnMap[key]} = @${columnMap[key]}`)
      params[columnMap[key]] = value
    }
  }

  if (sets.length > 0) {
    db.prepare(`UPDATE pitched_projects SET ${sets.join(', ')} WHERE id = @id`).run(params)
  }
  return getPitchedProjectById(id)
}

export function deletePitchedProject(id: string) {
  db.prepare('DELETE FROM pitched_projects WHERE id = ?').run(id)
}

export function expressInterest(id: string) {
  db.prepare('UPDATE pitched_projects SET interested_count = interested_count + 1 WHERE id = ?').run(id)
  return getPitchedProjectById(id)
}

export function allocateFunding(id: string, amount: number) {
  db.prepare('UPDATE pitched_projects SET funded_amount = funded_amount + ? WHERE id = ?').run(amount, id)
  return getPitchedProjectById(id)
}
