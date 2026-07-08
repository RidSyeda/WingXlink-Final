import { db } from '../db.js'
import { newId } from '../lib/ids.js'

interface NotificationRow {
  id: string
  user_id: string
  type: string
  title: string
  message: string
  read: number
  created_at: string
  related_id: string | null
}

function serialize(row: NotificationRow) {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    message: row.message,
    read: !!row.read,
    createdAt: row.created_at,
    relatedId: row.related_id ?? undefined,
  }
}

export function pushNotification(userId: string, type: string, title: string, message: string, relatedId?: string) {
  const id = newId('notif')
  db.prepare('INSERT INTO notifications (id, user_id, type, title, message, related_id) VALUES (?, ?, ?, ?, ?, ?)').run(
    id,
    userId,
    type,
    title,
    message,
    relatedId ?? null,
  )
}

export function getNotificationsForUser(userId: string) {
  const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC').all(userId) as NotificationRow[]
  return rows.map(serialize)
}

export function markNotificationRead(id: string, userId: string) {
  db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?').run(id, userId)
}

export function markAllNotificationsRead(userId: string) {
  db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(userId)
}
