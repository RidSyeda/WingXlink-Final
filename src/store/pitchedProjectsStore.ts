import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { PitchedProject } from '@/types'

let state: PitchedProject[] = []
const listeners = new Set<() => void>()

function setState(next: PitchedProject[]) {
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

export function getPitchedProjectById(id: string) {
  return state.find((p) => p.id === id)
}

export async function loadPitchedProjects() {
  try {
    setState((await api.get('/api/pitched-projects')) as PitchedProject[])
  } catch {
    setState([])
  }
}

export const ready = loadPitchedProjects()

export interface PitchedProjectDraft {
  title: string
  description: string
  fundingRequest: string
  category: string
}

function pitchFormData(draft: Partial<PitchedProjectDraft>, file?: File) {
  const form = new FormData()
  if (draft.title !== undefined) form.append('title', draft.title)
  if (draft.description !== undefined) form.append('description', draft.description)
  if (draft.fundingRequest !== undefined) form.append('fundingRequest', draft.fundingRequest)
  if (draft.category !== undefined) form.append('category', draft.category)
  if (file) form.append('attachment', file)
  return form
}

export async function createPitchedProject(draft: PitchedProjectDraft, file?: File) {
  const pitch = (await api.upload('POST', '/api/pitched-projects', pitchFormData(draft, file))) as PitchedProject
  setState([pitch, ...state])
  return pitch
}

export async function updatePitchedProject(id: string, patch: Partial<PitchedProjectDraft>, file?: File) {
  const pitch = (await api.upload('PATCH', `/api/pitched-projects/${id}`, pitchFormData(patch, file))) as PitchedProject
  setState(state.map((p) => (p.id === id ? pitch : p)))
  return pitch
}

export async function deletePitchedProject(id: string) {
  await api.delete(`/api/pitched-projects/${id}`)
  setState(state.filter((p) => p.id !== id))
}

export async function expressInterest(id: string) {
  const pitch = (await api.post(`/api/pitched-projects/${id}/interest`)) as PitchedProject
  setState(state.map((p) => (p.id === id ? pitch : p)))
  return pitch
}

export async function allocatePitchFunding(id: string, amount: number) {
  const pitch = (await api.post(`/api/pitched-projects/${id}/allocate`, { amount })) as PitchedProject
  setState(state.map((p) => (p.id === id ? pitch : p)))
  return pitch
}

export function usePitchedProjectsStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
