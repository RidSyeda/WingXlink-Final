import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Job } from '@/types'

export function useSavedJobs(talentId: string | undefined) {
  const [savedJobIds, setSavedJobIds] = useState<string[]>([])

  useEffect(() => {
    if (!talentId) {
      setSavedJobIds([])
      return
    }
    let cancelled = false
    api
      .get('/api/saved-jobs')
      .then((jobs: Job[]) => {
        if (!cancelled) setSavedJobIds(jobs.map((j) => j.id))
      })
      .catch(() => {
        if (!cancelled) setSavedJobIds([])
      })
    return () => {
      cancelled = true
    }
  }, [talentId])

  const toggleSave = useCallback(
    (jobId: string) => {
      if (!talentId) return
      const alreadySaved = savedJobIds.includes(jobId)
      setSavedJobIds((prev) => (alreadySaved ? prev.filter((id) => id !== jobId) : [...prev, jobId]))
      const request = alreadySaved ? api.delete(`/api/saved-jobs/${jobId}`) : api.post(`/api/saved-jobs/${jobId}`)
      request.catch(() => {
        setSavedJobIds((prev) => (alreadySaved ? [...prev, jobId] : prev.filter((id) => id !== jobId)))
      })
    },
    [talentId, savedJobIds],
  )

  return { savedJobIds, toggleSave }
}
