import { useCallback, useMemo } from 'react'
import {
  createPitchedProject as createInStore,
  deletePitchedProject as deleteInStore,
  updatePitchedProject as updateInStore,
  usePitchedProjectsStore,
  type PitchedProjectDraft,
} from '@/store/pitchedProjectsStore'

export type { PitchedProjectDraft }

export function usePitchedProjects(creatorId: string | undefined) {
  const allPitches = usePitchedProjectsStore()

  const pitches = useMemo(() => (creatorId ? allPitches.filter((p) => p.creatorId === creatorId) : []), [allPitches, creatorId])

  const createPitch = useCallback((draft: PitchedProjectDraft, file?: File) => createInStore(draft, file), [])
  const updatePitch = useCallback((id: string, patch: Partial<PitchedProjectDraft>, file?: File) => updateInStore(id, patch, file), [])
  const deletePitch = useCallback(deleteInStore, [])

  return { pitches, createPitch, updatePitch, deletePitch }
}
