import { Router } from 'express'
import { requireRole } from '../middleware/auth.js'
import { getPipelineCandidateById, getPipelineForHiringManager, getTalentPoolForHiringManager, setPipelineStage, upsertPipelineCandidate } from '../repos/pipeline.js'
import { getJobById } from '../repos/jobs.js'

export const pipelineRouter = Router()

pipelineRouter.get('/', requireRole('hiring-manager'), (req, res) => {
  res.json(getPipelineForHiringManager(req.userCompanyId!))
})

pipelineRouter.get('/talent-pool', requireRole('hiring-manager'), (req, res) => {
  res.json(getTalentPoolForHiringManager(req.userCompanyId!))
})

pipelineRouter.post('/', requireRole('hiring-manager'), (req, res) => {
  const { applicationId, talentId, jobId, stage } = req.body ?? {}
  const job = getJobById(jobId)
  if (!job) {
    res.status(404).json({ error: 'Job not found' })
    return
  }
  if (job.companyId !== req.userCompanyId) {
    res.status(403).json({ error: 'You do not own this job posting' })
    return
  }
  res.status(201).json(upsertPipelineCandidate(applicationId, talentId, jobId, stage))
})

pipelineRouter.patch('/:id', requireRole('hiring-manager'), (req, res) => {
  const candidate = getPipelineCandidateById(req.params.id)
  if (!candidate) {
    res.status(404).json({ error: 'Candidate not found' })
    return
  }
  const job = getJobById(candidate.jobId)
  if (!job || job.companyId !== req.userCompanyId) {
    res.status(403).json({ error: 'You do not own the job this candidate applied to' })
    return
  }
  res.json(setPipelineStage(req.params.id, req.body?.stage))
})
