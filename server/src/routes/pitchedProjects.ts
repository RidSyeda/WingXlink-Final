import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { makeUploader, publicUrlFor } from '../middleware/upload.js'
import {
  allocateFunding,
  createPitchedProject,
  deletePitchedProject,
  expressInterest,
  getAllPitchedProjects,
  getPitchedProjectById,
  updatePitchedProject,
} from '../repos/pitchedProjects.js'

export const pitchedProjectsRouter = Router()
const uploadAttachment = makeUploader('pitched-projects')

pitchedProjectsRouter.get('/', (_req, res) => {
  res.json(getAllPitchedProjects())
})

pitchedProjectsRouter.get('/:id', (req, res) => {
  const pitch = getPitchedProjectById(req.params.id)
  if (!pitch) {
    res.status(404).json({ error: 'Pitched project not found' })
    return
  }
  res.json(pitch)
})

pitchedProjectsRouter.post('/', requireRole('talent'), uploadAttachment.single('attachment'), (req, res) => {
  const { title, description, fundingRequest, category } = req.body ?? {}
  const attachment = req.file ? { name: req.file.originalname, url: publicUrlFor('pitched-projects', req.file.filename) } : undefined
  const pitch = createPitchedProject(req.userId!, { title, description, fundingRequest, category, attachment })
  res.status(201).json(pitch)
})

pitchedProjectsRouter.patch('/:id', requireRole('talent'), uploadAttachment.single('attachment'), (req, res) => {
  const existing = getPitchedProjectById(req.params.id)
  if (!existing) {
    res.status(404).json({ error: 'Pitched project not found' })
    return
  }
  if (existing.creatorId !== req.userId) {
    res.status(403).json({ error: 'You do not own this pitched project' })
    return
  }

  const patch: Record<string, unknown> = {}
  for (const key of ['title', 'description', 'fundingRequest', 'category']) {
    if (req.body?.[key] !== undefined) patch[key] = req.body[key]
  }
  if (req.file) {
    patch.attachment = { name: req.file.originalname, url: publicUrlFor('pitched-projects', req.file.filename) }
  }
  res.json(updatePitchedProject(req.params.id, patch))
})

pitchedProjectsRouter.delete('/:id', requireRole('talent'), (req, res) => {
  const existing = getPitchedProjectById(req.params.id)
  if (!existing) {
    res.status(404).json({ error: 'Pitched project not found' })
    return
  }
  if (existing.creatorId !== req.userId) {
    res.status(403).json({ error: 'You do not own this pitched project' })
    return
  }
  deletePitchedProject(req.params.id)
  res.status(204).send()
})

pitchedProjectsRouter.post('/:id/interest', requireAuth, (req, res) => {
  const pitch = expressInterest(req.params.id)
  if (!pitch) {
    res.status(404).json({ error: 'Pitched project not found' })
    return
  }
  res.json(pitch)
})

pitchedProjectsRouter.post('/:id/allocate', requireAuth, (req, res) => {
  const amount = Number(req.body?.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ error: 'amount must be a positive number' })
    return
  }
  const pitch = allocateFunding(req.params.id, amount)
  if (!pitch) {
    res.status(404).json({ error: 'Pitched project not found' })
    return
  }
  res.json(pitch)
})
