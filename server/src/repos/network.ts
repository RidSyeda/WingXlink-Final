import { db } from '../db.js'
import { pushNotification } from './notifications.js'
import { ensureConversation } from './messages.js'
import { getProfileRowById } from './profiles.js'

function isFollowing(followerId: string, followingId: string) {
  const row = db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(followerId, followingId)
  return !!row
}

export function getConnectionStatus(userId: string, otherUserId: string): 'none' | 'following' | 'mutual' {
  const follows = isFollowing(userId, otherUserId)
  const followedBy = isFollowing(otherUserId, userId)
  if (follows && followedBy) return 'mutual'
  if (follows) return 'following'
  return 'none'
}

export function getFollowingIds(userId: string) {
  const rows = db.prepare('SELECT following_id FROM follows WHERE follower_id = ?').all(userId) as { following_id: string }[]
  return rows.map((r) => r.following_id)
}

export function follow(followerId: string, followingId: string) {
  db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)').run(followerId, followingId)

  if (isFollowing(followingId, followerId)) {
    ensureConversation(followerId, followingId)
    const follower = getProfileRowById(followerId)
    const target = getProfileRowById(followingId)
    if (follower && target) {
      pushNotification(followingId, 'connection', 'New connection', `${follower.full_name} followed you back — you can now message directly.`, followerId)
      pushNotification(followerId, 'connection', 'New connection', `${target.full_name} followed you back — you can now message directly.`, followingId)
    }
  }
  return getConnectionStatus(followerId, followingId)
}

export function unfollow(followerId: string, followingId: string) {
  db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(followerId, followingId)
  return getConnectionStatus(followerId, followingId)
}
