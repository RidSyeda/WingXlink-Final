import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { follow, getConnectionStatus, getFollowingIds, unfollow } from '../repos/network.js'

export const networkRouter = Router()

networkRouter.get('/following', requireAuth, (req, res) => {
  res.json(getFollowingIds(req.userId!))
})

networkRouter.get('/status/:userId', requireAuth, (req, res) => {
  res.json({ status: getConnectionStatus(req.userId!, req.params.userId) })
})

networkRouter.post('/:userId', requireAuth, (req, res) => {
  res.json({ status: follow(req.userId!, req.params.userId) })
})

networkRouter.delete('/:userId', requireAuth, (req, res) => {
  res.json({ status: unfollow(req.userId!, req.params.userId) })
})
