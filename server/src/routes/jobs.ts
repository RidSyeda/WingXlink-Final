import { Router } from 'express'
import { requireRole } from '../middleware/auth.js'
import { createJob, deleteJob, getAllJobs, getJobById, updateJob } from '../repos/jobs.js'

export const jobsRouter = Router()

jobsRouter.get('/', (_req, res) => {
  res.json(getAllJobs())
})

jobsRouter.get('/:id', (req, res) => {
  const job = getJobById(req.params.id)
  if (!job) {
    res.status(404).json({ error: 'Job not found' })
    return
  }
  res.json(job)
})

jobsRouter.post('/', requireRole('hiring-manager'), (req, res) => {
  const job = createJob(req.userId!, req.userCompanyId!, req.body ?? {})
  res.status(201).json(job)
})

jobsRouter.patch('/:id', requireRole('hiring-manager'), (req, res) => {
  const existing = getJobById(req.params.id)
  if (!existing) {
    res.status(404).json({ error: 'Job not found' })
    return
  }
  if (existing.companyId !== req.userCompanyId) {
    res.status(403).json({ error: 'You do not own this job posting' })
    return
  }
  res.json(updateJob(req.params.id, req.body ?? {}))
})

jobsRouter.delete('/:id', requireRole('hiring-manager'), (req, res) => {
  const existing = getJobById(req.params.id)
  if (!existing) {
    res.status(404).json({ error: 'Job not found' })
    return
  }
  if (existing.companyId !== req.userCompanyId) {
    res.status(403).json({ error: 'You do not own this job posting' })
    return
  }
  deleteJob(req.params.id)
  res.status(204).send()
})
