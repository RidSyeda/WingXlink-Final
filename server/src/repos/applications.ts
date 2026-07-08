import { db } from '../db.js'
import { newId } from '../lib/ids.js'
import { getJobById } from './jobs.js'
import { pushNotification } from './notifications.js'

interface ApplicationRow {
  id: string
  job_id: string
  talent_id: string
  status: string
  applied_at: string
  withdrawn: number
  cover_note: string | null
  attachment_name: string | null
  attachment_url: string | null
}

function serialize(row: ApplicationRow) {
  return {
    id: row.id,
    jobId: row.job_id,
    talentId: row.talent_id,
    status: row.status,
    appliedAt: row.applied_at,
    withdrawn: !!row.withdrawn,
    coverNote: row.cover_note ?? undefined,
    attachment: row.attachment_url ? { name: row.attachment_name ?? '', url: row.attachment_url } : undefined,
  }
}

export function getApplicationById(id: string) {
  const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(id) as ApplicationRow | undefined
  return row ? serialize(row) : undefined
}

export function getApplicationsForTalent(talentId: string) {
  const rows = db.prepare('SELECT * FROM applications WHERE talent_id = ? ORDER BY applied_at DESC').all(talentId) as ApplicationRow[]
  return rows.map(serialize)
}

export function getApplicationsForJob(jobId: string) {
  const rows = db.prepare('SELECT * FROM applications WHERE job_id = ? ORDER BY applied_at DESC').all(jobId) as ApplicationRow[]
  return rows.map(serialize)
}

export function getApplicationsForHiringManager(companyId: string) {
  const rows = db
    .prepare(
      `SELECT applications.* FROM applications
       JOIN jobs ON jobs.id = applications.job_id
       WHERE jobs.company_id = ?
       ORDER BY applications.applied_at DESC`,
    )
    .all(companyId) as ApplicationRow[]
  return rows.map(serialize)
}

export interface CreateApplicationInput {
  jobId: string
  coverNote?: string
  attachment?: { name: string; url: string }
}

export function createApplication(talentId: string, input: CreateApplicationInput) {
  const id = newId('app')
  db.prepare(
    `INSERT INTO applications (id, job_id, talent_id, status, cover_note, attachment_name, attachment_url)
     VALUES (?, ?, ?, 'Applied', ?, ?, ?)`,
  ).run(id, input.jobId, talentId, input.coverNote ?? null, input.attachment?.name ?? null, input.attachment?.url ?? null)

  const job = getJobById(input.jobId)
  if (job) {
    pushNotification(job.hiringManagerId, 'application-status', 'New application received', `A new application was submitted for "${job.title}".`, job.id)
  }
  return getApplicationById(id)!
}

const STATUS_COPY: Record<string, string> = {
  Applied: 'Your application has been received.',
  Reviewing: 'Your application is now being reviewed.',
  Shortlisted: 'has shortlisted you.',
  'Call back': 'has moved you to Callback.',
  Hired: 'has hired you for the role.',
  Rejected: 'was not successful this time.',
}

export function setApplicationStatus(id: string, status: string) {
  const application = getApplicationById(id)
  if (!application) return undefined
  db.prepare('UPDATE applications SET status = ? WHERE id = ?').run(status, id)

  const job = getJobById(application.jobId)
  if (job) {
    pushNotification(
      application.talentId,
      'application-status',
      status === 'Rejected' ? 'Application update' : 'Application status changed',
      `"${job.title}" ${STATUS_COPY[status] ?? `is now ${status}.`}`,
      job.id,
    )
  }
  return getApplicationById(id)
}

export function withdrawApplication(id: string) {
  db.prepare('UPDATE applications SET withdrawn = 1 WHERE id = ?').run(id)
  return getApplicationById(id)
}
