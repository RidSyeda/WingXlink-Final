import { Router } from 'express'
import { requireRole } from '../middleware/auth.js'
import { makeUploader, publicUrlFor } from '../middleware/upload.js'
import { addAttachments, createProject, deleteProject, getAllProjects, getProjectById, removeAttachment, updateProject } from '../repos/projects.js'

export const projectsRouter = Router()
const uploadAttachments = makeUploader('projects')

projectsRouter.get('/', (_req, res) => {
  res.json(getAllProjects())
})

projectsRouter.get('/:id', (req, res) => {
  const project = getProjectById(req.params.id)
  if (!project) {
    res.status(404).json({ error: 'Project not found' })
    return
  }
  res.json(project)
})

projectsRouter.post('/', requireRole('hiring-manager'), uploadAttachments.array('attachments', 10), (req, res) => {
  const { title, description, fundingRequest, startDate, endDate } = req.body ?? {}
  const allocateCapitalEnabled = req.body?.allocateCapitalEnabled === 'true' || req.body?.allocateCapitalEnabled === true
  const files = (req.files as Express.Multer.File[] | undefined) ?? []
  const attachments = files.map((f) => ({ name: f.originalname, url: publicUrlFor('projects', f.filename) }))

  const project = createProject(req.userId!, {
    title,
    description,
    fundingRequest: fundingRequest || undefined,
    startDate,
    endDate,
    allocateCapitalEnabled,
    attachments,
  })
  res.status(201).json(project)
})

projectsRouter.patch('/:id', requireRole('hiring-manager'), uploadAttachments.array('attachments', 10), (req, res) => {
  const existing = getProjectById(req.params.id)
  if (!existing) {
    res.status(404).json({ error: 'Project not found' })
    return
  }
  if (existing.creatorId !== req.userId) {
    res.status(403).json({ error: 'You do not own this project' })
    return
  }

  const patch: Record<string, unknown> = {}
  for (const key of ['title', 'description', 'fundingRequest', 'startDate', 'endDate']) {
    if (req.body?.[key] !== undefined) patch[key] = req.body[key]
  }
  if (req.body?.allocateCapitalEnabled !== undefined) {
    patch.allocateCapitalEnabled = req.body.allocateCapitalEnabled === 'true' || req.body.allocateCapitalEnabled === true
  }
  updateProject(req.params.id, patch)

  if (req.body?.removeAttachments) {
    const names: string[] = JSON.parse(req.body.removeAttachments)
    for (const name of names) removeAttachment(req.params.id, name)
  }

  const files = (req.files as Express.Multer.File[] | undefined) ?? []
  if (files.length > 0) {
    addAttachments(
      req.params.id,
      files.map((f) => ({ name: f.originalname, url: publicUrlFor('projects', f.filename) })),
    )
  }

  res.json(getProjectById(req.params.id))
})

projectsRouter.delete('/:id', requireRole('hiring-manager'), (req, res) => {
  const existing = getProjectById(req.params.id)
  if (!existing) {
    res.status(404).json({ error: 'Project not found' })
    return
  }
  if (existing.creatorId !== req.userId) {
    res.status(403).json({ error: 'You do not own this project' })
    return
  }
  deleteProject(req.params.id)
  res.status(204).send()
})
