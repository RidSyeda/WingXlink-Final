import { db } from '../db.js'
import { newId } from '../lib/ids.js'

interface ProjectRow {
  id: string
  title: string
  description: string
  funding_request: string | null
  attachments: string
  creator_id: string
  start_date: string
  end_date: string
  allocate_capital_enabled: number
  cover_color: string
}

interface AttachmentEntry {
  name: string
  url: string
}

function getJobIdsForProject(projectId: string) {
  const rows = db.prepare('SELECT id FROM jobs WHERE project_id = ?').all(projectId) as { id: string }[]
  return rows.map((r) => r.id)
}

function serializeProject(row: ProjectRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    fundingRequest: row.funding_request ?? undefined,
    attachments: JSON.parse(row.attachments) as AttachmentEntry[],
    creatorId: row.creator_id,
    startDate: row.start_date,
    endDate: row.end_date,
    jobIds: getJobIdsForProject(row.id),
    allocateCapitalEnabled: !!row.allocate_capital_enabled,
    coverColor: row.cover_color,
  }
}

export function getAllProjects() {
  const rows = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all() as ProjectRow[]
  return rows.map(serializeProject)
}

export function getProjectById(id: string) {
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as ProjectRow | undefined
  return row ? serializeProject(row) : undefined
}

export function getProjectsByCreator(creatorId: string) {
  const rows = db.prepare('SELECT * FROM projects WHERE creator_id = ? ORDER BY created_at DESC').all(creatorId) as ProjectRow[]
  return rows.map(serializeProject)
}

export interface ProjectInput {
  title: string
  description: string
  fundingRequest?: string
  startDate: string
  endDate: string
  allocateCapitalEnabled: boolean
  attachments?: AttachmentEntry[]
}

export function createProject(creatorId: string, input: ProjectInput) {
  const id = newId('project')
  db.prepare(
    `INSERT INTO projects (id, title, description, funding_request, attachments, creator_id, start_date, end_date, allocate_capital_enabled)
     VALUES (@id, @title, @description, @fundingRequest, @attachments, @creatorId, @startDate, @endDate, @allocateCapitalEnabled)`,
  ).run({
    id,
    title: input.title,
    description: input.description,
    fundingRequest: input.fundingRequest ?? null,
    attachments: JSON.stringify(input.attachments ?? []),
    creatorId,
    startDate: input.startDate,
    endDate: input.endDate,
    allocateCapitalEnabled: input.allocateCapitalEnabled ? 1 : 0,
  })
  return getProjectById(id)!
}

const PROJECT_COLUMN_MAP: Record<string, string> = {
  title: 'title',
  description: 'description',
  fundingRequest: 'funding_request',
  startDate: 'start_date',
  endDate: 'end_date',
}

export function updateProject(id: string, patch: Record<string, unknown>) {
  const sets: string[] = []
  const params: Record<string, unknown> = { id }

  for (const [key, value] of Object.entries(patch)) {
    if (key === 'allocateCapitalEnabled') {
      sets.push('allocate_capital_enabled = @allocateCapitalEnabled')
      params.allocateCapitalEnabled = value ? 1 : 0
    } else if (PROJECT_COLUMN_MAP[key]) {
      sets.push(`${PROJECT_COLUMN_MAP[key]} = @${PROJECT_COLUMN_MAP[key]}`)
      params[PROJECT_COLUMN_MAP[key]] = value
    }
  }

  if (sets.length > 0) {
    db.prepare(`UPDATE projects SET ${sets.join(', ')} WHERE id = @id`).run(params)
  }
  return getProjectById(id)
}

export function addAttachments(id: string, newAttachments: AttachmentEntry[]) {
  const row = db.prepare('SELECT attachments FROM projects WHERE id = ?').get(id) as { attachments: string } | undefined
  if (!row) return undefined
  const current = JSON.parse(row.attachments) as AttachmentEntry[]
  const updated = [...current, ...newAttachments]
  db.prepare('UPDATE projects SET attachments = ? WHERE id = ?').run(JSON.stringify(updated), id)
  return getProjectById(id)
}

export function removeAttachment(id: string, name: string) {
  const row = db.prepare('SELECT attachments FROM projects WHERE id = ?').get(id) as { attachments: string } | undefined
  if (!row) return undefined
  const current = JSON.parse(row.attachments) as AttachmentEntry[]
  const updated = current.filter((a) => a.name !== name)
  db.prepare('UPDATE projects SET attachments = ? WHERE id = ?').run(JSON.stringify(updated), id)
  return getProjectById(id)
}

export function deleteProject(id: string) {
  db.prepare('DELETE FROM projects WHERE id = ?').run(id)
}
