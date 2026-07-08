import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { getNotificationsForUser, markAllNotificationsRead, markNotificationRead } from '../repos/notifications.js'

export const notificationsRouter = Router()

notificationsRouter.get('/', requireAuth, (req, res) => {
  res.json(getNotificationsForUser(req.userId!))
})

notificationsRouter.patch('/read-all', requireAuth, (req, res) => {
  markAllNotificationsRead(req.userId!)
  res.json(getNotificationsForUser(req.userId!))
})

notificationsRouter.patch('/:id/read', requireAuth, (req, res) => {
  markNotificationRead(req.params.id, req.userId!)
  res.json(getNotificationsForUser(req.userId!))
})
