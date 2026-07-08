import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { makeUploader, publicUrlFor } from '../middleware/upload.js'
import {
  createApplication,
  getApplicationById,
  getApplicationsForHiringManager,
  getApplicationsForJob,
  getApplicationsForTalent,
  setApplicationStatus,
  withdrawApplication,
} from '../repos/applications.js'
import { getJobById } from '../repos/jobs.js'

export const applicationsRouter = Router()
const uploadAttachment = makeUploader('applications')

applicationsRouter.get('/', requireAuth, (req, res) => {
  if (req.query.mine === '1') {
    res.json(getApplicationsForTalent(req.userId!))
    return
  }

  if (req.query.forMyJobs === '1') {
    if (req.userRole !== 'hiring-manager') {
      res.status(403).json({ error: 'Only hiring managers can view this' })
      return
    }
    res.json(getApplicationsForHiringManager(req.userCompanyId!))
    return
  }

  if (typeof req.query.jobId === 'string') {
    const job = getJobById(req.query.jobId)
    if (!job) {
      res.status(404).json({ error: 'Job not found' })
      return
    }
    if (req.userRole === 'hiring-manager' && job.companyId !== req.userCompanyId) {
      res.status(403).json({ error: 'You do not own this job posting' })
      return
    }
    res.json(getApplicationsForJob(req.query.jobId))
    return
  }

  res.status(400).json({ error: 'Provide mine=1, forMyJobs=1, or jobId' })
})

applicationsRouter.post('/', requireRole('talent'), uploadAttachment.single('attachment'), (req, res) => {
  const { jobId, coverNote } = req.body ?? {}
  const job = getJobById(jobId)
  if (!job) {
    res.status(404).json({ error: 'Job not found' })
    return
  }
  if (job.applicationType === 'portfolio' && !req.file) {
    res.status(400).json({ error: 'This role requires a CV, portfolio, or supporting work to be attached.' })
    return
  }

  const attachment = req.file ? { name: req.file.originalname, url: publicUrlFor('applications', req.file.filename) } : undefined
  const application = createApplication(req.userId!, { jobId, coverNote, attachment })
  res.status(201).json(application)
})

applicationsRouter.patch('/:id/status', requireRole('hiring-manager'), (req, res) => {
  const application = getApplicationById(req.params.id)
  if (!application) {
    res.status(404).json({ error: 'Application not found' })
    return
  }
  const job = getJobById(application.jobId)
  if (!job || job.companyId !== req.userCompanyId) {
    res.status(403).json({ error: 'You do not own the job this application belongs to' })
    return
  }
  const { status } = req.body ?? {}
  res.json(setApplicationStatus(req.params.id, status))
})

applicationsRouter.patch('/:id/withdraw', requireRole('talent'), (req, res) => {
  const application = getApplicationById(req.params.id)
  if (!application) {
    res.status(404).json({ error: 'Application not found' })
    return
  }
  if (application.talentId !== req.userId) {
    res.status(403).json({ error: 'This is not your application' })
    return
  }
  res.json(withdrawApplication(req.params.id))
})
