import { db } from '../db.js'
import { newId } from '../lib/ids.js'
import { getJobById } from './jobs.js'
import { pushNotification } from './notifications.js'

interface PipelineRow {
  id: string
  application_id: string
  talent_id: string
  job_id: string
  stage: string
  reached_callback: number
  updated_at: string
}

function serialize(row: PipelineRow) {
  return {
    id: row.id,
    applicationId: row.application_id,
    talentId: row.talent_id,
    jobId: row.job_id,
    stage: row.stage,
    reachedCallback: !!row.reached_callback,
    updatedAt: row.updated_at,
  }
}

const CALLBACK_PLUS = new Set(['Callback', 'Offer', 'Hired'])

export function getPipelineCandidateById(id: string) {
  const row = db.prepare('SELECT * FROM pipeline_candidates WHERE id = ?').get(id) as PipelineRow | undefined
  return row ? serialize(row) : undefined
}

export function getPipelineForHiringManager(companyId: string) {
  const rows = db
    .prepare(
      `SELECT pipeline_candidates.* FROM pipeline_candidates
       JOIN jobs ON jobs.id = pipeline_candidates.job_id
       WHERE jobs.company_id = ? AND pipeline_candidates.stage != 'Rejected'
       ORDER BY pipeline_candidates.updated_at DESC`,
    )
    .all(companyId) as PipelineRow[]
  return rows.map(serialize)
}

export function getTalentPoolForHiringManager(companyId: string) {
  const rows = db
    .prepare(
      `SELECT pipeline_candidates.* FROM pipeline_candidates
       JOIN jobs ON jobs.id = pipeline_candidates.job_id
       WHERE jobs.company_id = ? AND pipeline_candidates.reached_callback = 1
       ORDER BY pipeline_candidates.updated_at DESC`,
    )
    .all(companyId) as PipelineRow[]
  return rows.map(serialize)
}

export function upsertPipelineCandidate(applicationId: string, talentId: string, jobId: string, stage: string) {
  const existing = db.prepare('SELECT * FROM pipeline_candidates WHERE application_id = ?').get(applicationId) as PipelineRow | undefined
  if (existing) {
    const reachedCallback = !!existing.reached_callback || CALLBACK_PLUS.has(stage)
    db.prepare('UPDATE pipeline_candidates SET stage = ?, reached_callback = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      stage,
      reachedCallback ? 1 : 0,
      existing.id,
    )
    return getPipelineCandidateById(existing.id)!
  }

  const id = newId('pc')
  db.prepare('INSERT INTO pipeline_candidates (id, application_id, talent_id, job_id, stage, reached_callback) VALUES (?, ?, ?, ?, ?, ?)').run(
    id,
    applicationId,
    talentId,
    jobId,
    stage,
    CALLBACK_PLUS.has(stage) ? 1 : 0,
  )
  return getPipelineCandidateById(id)!
}

export function setPipelineStage(id: string, stage: string) {
  const existing = getPipelineCandidateById(id)
  if (!existing) return undefined
  const reachedCallback = existing.reachedCallback || CALLBACK_PLUS.has(stage)
  db.prepare('UPDATE pipeline_candidates SET stage = ?, reached_callback = ?, updated_at = datetime(\'now\') WHERE id = ?').run(stage, reachedCallback ? 1 : 0, id)

  const job = getJobById(existing.jobId)
  if (job) {
    pushNotification(
      existing.talentId,
      'pipeline-update',
      stage === 'Rejected' ? 'Application update' : `Moved to ${stage}`,
      stage === 'Rejected' ? `Your application for "${job.title}" was not successful this time.` : `Your pipeline status for "${job.title}" has moved to ${stage}.`,
      job.id,
    )
  }
  return getPipelineCandidateById(id)
}
