import { Router, type Request } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { ensureConversation, getConversationById, getConversationsForUser, getMessagesForConversation, sendMessage } from '../repos/messages.js'

export const messagesRouter = Router()

function assertParticipant(req: Request, conversationId: string) {
  const conversation = getConversationById(conversationId)
  if (!conversation) return { ok: false as const, status: 404, error: 'Conversation not found' }
  if (!conversation.participantIds.includes(req.userId!)) return { ok: false as const, status: 403, error: 'You are not part of this conversation' }
  return { ok: true as const, conversation }
}

messagesRouter.get('/', requireAuth, (req, res) => {
  res.json(getConversationsForUser(req.userId!))
})

messagesRouter.post('/ensure/:userId', requireAuth, (req, res) => {
  res.status(201).json(ensureConversation(req.userId!, req.params.userId))
})

messagesRouter.get('/:id/messages', requireAuth, (req, res) => {
  const check = assertParticipant(req, req.params.id)
  if (!check.ok) {
    res.status(check.status).json({ error: check.error })
    return
  }
  res.json(getMessagesForConversation(req.params.id))
})

messagesRouter.post('/:id/messages', requireAuth, (req, res) => {
  const check = assertParticipant(req, req.params.id)
  if (!check.ok) {
    res.status(check.status).json({ error: check.error })
    return
  }
  const { content } = req.body ?? {}
  if (!content || typeof content !== 'string') {
    res.status(400).json({ error: 'content is required' })
    return
  }
  res.status(201).json(sendMessage(req.params.id, req.userId!, content))
})
