import { db } from '../db.js'
import { newId } from '../lib/ids.js'
import { pushNotification } from './notifications.js'
import { getProfileRowById } from './profiles.js'

interface ConversationRow {
  id: string
  participant_a: string
  participant_b: string
  last_message_preview: string
  last_message_at: string
}

interface MessageRow {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  sent_at: string
  read: number
}

function serializeConversation(row: ConversationRow) {
  return {
    id: row.id,
    participantIds: [row.participant_a, row.participant_b] as [string, string],
    lastMessagePreview: row.last_message_preview,
    lastMessageAt: row.last_message_at,
  }
}

function serializeMessage(row: MessageRow) {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    content: row.content,
    sentAt: row.sent_at,
    read: !!row.read,
  }
}

export function getConversationsForUser(userId: string) {
  const rows = db
    .prepare('SELECT * FROM conversations WHERE participant_a = ? OR participant_b = ? ORDER BY last_message_at DESC')
    .all(userId, userId) as ConversationRow[]
  return rows.map(serializeConversation)
}

export function getConversationById(id: string) {
  const row = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id) as ConversationRow | undefined
  return row ? serializeConversation(row) : undefined
}

export function ensureConversation(userIdA: string, userIdB: string) {
  const existing = db
    .prepare(
      `SELECT * FROM conversations WHERE (participant_a = ? AND participant_b = ?) OR (participant_a = ? AND participant_b = ?)`,
    )
    .get(userIdA, userIdB, userIdB, userIdA) as ConversationRow | undefined
  if (existing) return serializeConversation(existing)

  const id = newId('conv')
  db.prepare('INSERT INTO conversations (id, participant_a, participant_b, last_message_preview) VALUES (?, ?, ?, ?)').run(
    id,
    userIdA,
    userIdB,
    'You are now connected — say hello!',
  )
  return getConversationById(id)!
}

export function getMessagesForConversation(conversationId: string) {
  const rows = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY sent_at ASC').all(conversationId) as MessageRow[]
  return rows.map(serializeMessage)
}

export function sendMessage(conversationId: string, senderId: string, content: string) {
  const id = newId('msg')
  db.prepare('INSERT INTO messages (id, conversation_id, sender_id, content) VALUES (?, ?, ?, ?)').run(id, conversationId, senderId, content)
  db.prepare('UPDATE conversations SET last_message_preview = ?, last_message_at = datetime(\'now\') WHERE id = ?').run(content, conversationId)

  const conversation = getConversationById(conversationId)
  const recipientId = conversation?.participantIds.find((p) => p !== senderId)
  const sender = getProfileRowById(senderId)
  if (recipientId && sender) {
    pushNotification(recipientId, 'message', 'New message', `${sender.full_name} sent you a message.`, senderId)
  }
  return getMessagesForConversation(conversationId).find((m) => m.id === id)!
}
