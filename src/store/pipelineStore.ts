import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { PipelineCandidate, PipelineStage } from '@/types'

let state: PipelineCandidate[] = []
let talentPool: PipelineCandidate[] = []
const listeners = new Set<() => void>()

function setState(next: PipelineCandidate[]) {
  state = next
  listeners.forEach((l) => l())
}

function setTalentPool(next: PipelineCandidate[]) {
  talentPool = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export async function loadMine() {
  try {
    setState((await api.get('/api/pipeline')) as PipelineCandidate[])
  } catch {
    setState([])
  }
}

export async function loadTalentPool() {
  try {
    setTalentPool((await api.get('/api/pipeline/talent-pool')) as PipelineCandidate[])
  } catch {
    setTalentPool([])
  }
}

export function clear() {
  setState([])
  setTalentPool([])
}

export async function upsertPipelineCandidate(applicationId: string, talentId: string, jobId: string, stage: PipelineStage) {
  const candidate = (await api.post('/api/pipeline', { applicationId, talentId, jobId, stage })) as PipelineCandidate
  const idx = state.findIndex((c) => c.id === candidate.id)
  setState(idx >= 0 ? state.map((c) => (c.id === candidate.id ? candidate : c)) : [...state, candidate])
  return candidate
}

export async function setPipelineStage(candidateId: string, stage: PipelineStage) {
  const candidate = (await api.patch(`/api/pipeline/${candidateId}`, { stage })) as PipelineCandidate
  setState(state.map((c) => (c.id === candidateId ? candidate : c)))
  return candidate
}

export function usePipelineStore() {
  return useSyncExternalStore(subscribe, () => state)
}

export function useTalentPoolStore() {
  return useSyncExternalStore(subscribe, () => talentPool)
}
