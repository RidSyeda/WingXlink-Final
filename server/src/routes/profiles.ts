import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { makeUploader, publicUrlFor } from '../middleware/upload.js'
import {
  addActivityPost,
  addCredential,
  addEducation,
  addExperience,
  addPinnedWork,
  deleteActivityPost,
  deleteCredential,
  deleteEducation,
  deleteExperience,
  deletePinnedWork,
  getAllProfiles,
  getFullProfile,
  incrementProfileViews,
  setSkills,
  updateActivityPost,
  updateCredential,
  updateEducation,
  updateExperience,
  updatePinnedWork,
  updateProfileFields,
} from '../repos/profiles.js'

export const profilesRouter = Router()
const uploadMedia = makeUploader('portfolio')

profilesRouter.get('/', (_req, res) => {
  res.json(getAllProfiles())
})

profilesRouter.get('/:id', (req, res) => {
  const profile = getFullProfile(req.params.id)
  if (!profile) {
    res.status(404).json({ error: 'Profile not found' })
    return
  }
  if (req.userId && req.userId !== profile.id) {
    incrementProfileViews(profile.id)
    profile.profileViews += 1
  }
  res.json(profile)
})

profilesRouter.patch('/me', requireAuth, (req, res) => {
  const allowed = ['fullName', 'phone', 'location', 'headline', 'discipline', 'bio', 'interests', 'organisation', 'jobTitle']
  const patch: Record<string, unknown> = {}
  for (const key of allowed) {
    if (key in (req.body ?? {})) patch[key] = req.body[key]
  }
  res.json(updateProfileFields(req.userId!, patch))
})

profilesRouter.patch('/me/verify', requireAuth, (req, res) => {
  res.json(updateProfileFields(req.userId!, { verified: true }))
})

profilesRouter.patch('/me/skills', requireAuth, (req, res) => {
  const { skills } = req.body ?? {}
  if (!Array.isArray(skills)) {
    res.status(400).json({ error: 'skills must be an array of strings' })
    return
  }
  res.json(setSkills(req.userId!, skills))
})

profilesRouter.post('/me/pinned-work', requireAuth, uploadMedia.single('media'), (req, res) => {
  const { title, type, description, mediaKind } = req.body ?? {}
  const mediaUrl = req.file ? publicUrlFor('portfolio', req.file.filename) : ''
  res.status(201).json(addPinnedWork(req.userId!, { title, type, description, mediaUrl, mediaKind: mediaKind ?? 'document' }))
})

profilesRouter.patch('/me/pinned-work/:itemId', requireAuth, uploadMedia.single('media'), (req, res) => {
  const { title, type, description, mediaKind } = req.body ?? {}
  const patch: Record<string, string> = {}
  if (title !== undefined) patch.title = title
  if (type !== undefined) patch.type = type
  if (description !== undefined) patch.description = description
  if (mediaKind !== undefined) patch.mediaKind = mediaKind
  if (req.file) patch.mediaUrl = publicUrlFor('portfolio', req.file.filename)
  res.json(updatePinnedWork(req.userId!, req.params.itemId, patch))
})

profilesRouter.delete('/me/pinned-work/:itemId', requireAuth, (req, res) => {
  res.json(deletePinnedWork(req.userId!, req.params.itemId))
})

profilesRouter.post('/me/experience', requireAuth, (req, res) => {
  const { role, production, startDate, endDate, experienceType } = req.body ?? {}
  res.status(201).json(addExperience(req.userId!, { role, production, startDate, endDate, experienceType }))
})

profilesRouter.patch('/me/experience/:itemId', requireAuth, (req, res) => {
  res.json(updateExperience(req.userId!, req.params.itemId, req.body ?? {}))
})

profilesRouter.delete('/me/experience/:itemId', requireAuth, (req, res) => {
  res.json(deleteExperience(req.userId!, req.params.itemId))
})

profilesRouter.post('/me/education', requireAuth, (req, res) => {
  const { institution, qualification, yearsAttended } = req.body ?? {}
  res.status(201).json(addEducation(req.userId!, { institution, qualification, yearsAttended }))
})

profilesRouter.patch('/me/education/:itemId', requireAuth, (req, res) => {
  res.json(updateEducation(req.userId!, req.params.itemId, req.body ?? {}))
})

profilesRouter.delete('/me/education/:itemId', requireAuth, (req, res) => {
  res.json(deleteEducation(req.userId!, req.params.itemId))
})

profilesRouter.post('/me/credentials', requireAuth, (req, res) => {
  const { title, issuer, year } = req.body ?? {}
  res.status(201).json(addCredential(req.userId!, { title, issuer, year }))
})

profilesRouter.patch('/me/credentials/:itemId', requireAuth, (req, res) => {
  res.json(updateCredential(req.userId!, req.params.itemId, req.body ?? {}))
})

profilesRouter.delete('/me/credentials/:itemId', requireAuth, (req, res) => {
  res.json(deleteCredential(req.userId!, req.params.itemId))
})

profilesRouter.post('/me/activity', requireAuth, (req, res) => {
  const { content } = req.body ?? {}
  res.status(201).json(addActivityPost(req.userId!, content))
})

profilesRouter.patch('/me/activity/:postId', requireAuth, (req, res) => {
  res.json(updateActivityPost(req.userId!, req.params.postId, req.body?.content ?? ''))
})

profilesRouter.delete('/me/activity/:postId', requireAuth, (req, res) => {
  res.json(deleteActivityPost(req.userId!, req.params.postId))
})
