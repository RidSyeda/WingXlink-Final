import { useEffect, useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { ConnectionStatus } from '@/types'

let followingIds: string[] = []
let statusCache: Record<string, ConnectionStatus> = {}
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export async function loadFollowing() {
  try {
    followingIds = (await api.get('/api/follow/following')) as string[]
  } catch {
    followingIds = []
  }
  notify()
}

export function clear() {
  followingIds = []
  statusCache = {}
  notify()
}

export function useFollowingIds() {
  return useSyncExternalStore(subscribe, () => followingIds)
}

async function refreshStatus(otherUserId: string) {
  try {
    const { status } = (await api.get(`/api/follow/status/${otherUserId}`)) as { status: ConnectionStatus }
    statusCache = { ...statusCache, [otherUserId]: status }
    notify()
  } catch {
    // leave cache untouched on failure
  }
}

export function useConnectionStatus(otherUserId: string | undefined): ConnectionStatus {
  const cache = useSyncExternalStore(subscribe, () => statusCache)
  useEffect(() => {
    if (otherUserId && cache[otherUserId] === undefined) void refreshStatus(otherUserId)
  }, [otherUserId, cache])
  return otherUserId ? (cache[otherUserId] ?? 'none') : 'none'
}

export async function toggleFollow(otherUserId: string) {
  const current = statusCache[otherUserId]
  const isFollowing = current === 'following' || current === 'mutual'
  const { status } = (isFollowing ? await api.delete(`/api/follow/${otherUserId}`) : await api.post(`/api/follow/${otherUserId}`)) as {
    status: ConnectionStatus
  }
  statusCache = { ...statusCache, [otherUserId]: status }
  notify()
  void loadFollowing()
}
