import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Project } from '@/types'

export function useSavedProjects(talentId: string | undefined) {
  const [savedProjectIds, setSavedProjectIds] = useState<string[]>([])

  useEffect(() => {
    if (!talentId) {
      setSavedProjectIds([])
      return
    }
    let cancelled = false
    api
      .get('/api/saved-projects')
      .then((projects: Project[]) => {
        if (!cancelled) setSavedProjectIds(projects.map((p) => p.id))
      })
      .catch(() => {
        if (!cancelled) setSavedProjectIds([])
      })
    return () => {
      cancelled = true
    }
  }, [talentId])

  const toggleSave = useCallback(
    (projectId: string) => {
      if (!talentId) return
      const alreadySaved = savedProjectIds.includes(projectId)
      setSavedProjectIds((prev) => (alreadySaved ? prev.filter((id) => id !== projectId) : [...prev, projectId]))
      const request = alreadySaved ? api.delete(`/api/saved-projects/${projectId}`) : api.post(`/api/saved-projects/${projectId}`)
      request.catch(() => {
        setSavedProjectIds((prev) => (alreadySaved ? [...prev, projectId] : prev.filter((id) => id !== projectId)))
      })
    },
    [talentId, savedProjectIds],
  )

  return { savedProjectIds, toggleSave }
}
