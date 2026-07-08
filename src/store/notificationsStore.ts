import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { Notification } from '@/types'

let state: Notification[] = []
const listeners = new Set<() => void>()

function setState(next: Notification[]) {
  state = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return state
}

export async function loadMine() {
  try {
    setState((await api.get('/api/notifications')) as Notification[])
  } catch {
    setState([])
  }
}

export function clear() {
  setState([])
}

export async function markNotificationRead(id: string) {
  setState((await api.patch(`/api/notifications/${id}/read`)) as Notification[])
}

export async function markAllRead() {
  setState((await api.patch('/api/notifications/read-all')) as Notification[])
}

export function useNotificationsStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
