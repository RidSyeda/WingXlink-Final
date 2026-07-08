import { useEffect, useState } from 'react'
import { ready as profilesReady } from '@/store/profilesStore'
import { ready as jobsReady } from '@/store/jobsStore'
import { ready as projectsReady } from '@/store/projectsStore'
import { ready as pitchedReady } from '@/store/pitchedProjectsStore'

let resolved = false
const allReady = Promise.all([profilesReady, jobsReady, projectsReady, pitchedReady]).then(() => {
  resolved = true
})

// Public marketplace data (profiles, jobs, projects, pitched projects) is
// fetched once at module load. Gating first render on it means every
// synchronous lookup (getProfileById, getJobById, ...) is already populated
// by the time any page mounts, instead of resolving a beat later.
export function usePublicDataReady() {
  const [ready, setReady] = useState(resolved)
  useEffect(() => {
    if (ready) return
    let mounted = true
    void allReady.then(() => {
      if (mounted) setReady(true)
    })
    return () => {
      mounted = false
    }
  }, [ready])
  return ready
}
