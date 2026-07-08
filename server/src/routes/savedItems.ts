import { Router } from 'express'
import { db } from '../db.js'
import { requireRole } from '../middleware/auth.js'
import { getJobById } from '../repos/jobs.js'
import { getProjectById } from '../repos/projects.js'

export const savedJobsRouter = Router()
export const savedProjectsRouter = Router()

savedJobsRouter.get('/', requireRole('talent'), (req, res) => {
  const rows = db.prepare('SELECT job_id FROM saved_jobs WHERE talent_id = ? ORDER BY saved_at DESC').all(req.userId!) as { job_id: string }[]
  res.json(rows.map((r) => getJobById(r.job_id)).filter((j) => j !== undefined))
})

savedJobsRouter.post('/:jobId', requireRole('talent'), (req, res) => {
  db.prepare('INSERT OR IGNORE INTO saved_jobs (talent_id, job_id) VALUES (?, ?)').run(req.userId!, req.params.jobId)
  res.status(201).json({ ok: true })
})

savedJobsRouter.delete('/:jobId', requireRole('talent'), (req, res) => {
  db.prepare('DELETE FROM saved_jobs WHERE talent_id = ? AND job_id = ?').run(req.userId!, req.params.jobId)
  res.status(204).send()
})

savedProjectsRouter.get('/', requireRole('talent'), (req, res) => {
  const rows = db.prepare('SELECT project_id FROM saved_projects WHERE talent_id = ? ORDER BY saved_at DESC').all(req.userId!) as { project_id: string }[]
  res.json(rows.map((r) => getProjectById(r.project_id)).filter((p) => p !== undefined))
})

savedProjectsRouter.post('/:projectId', requireRole('talent'), (req, res) => {
  db.prepare('INSERT OR IGNORE INTO saved_projects (talent_id, project_id) VALUES (?, ?)').run(req.userId!, req.params.projectId)
  res.status(201).json({ ok: true })
})

savedProjectsRouter.delete('/:projectId', requireRole('talent'), (req, res) => {
  db.prepare('DELETE FROM saved_projects WHERE talent_id = ? AND project_id = ?').run(req.userId!, req.params.projectId)
  res.status(204).send()
})
