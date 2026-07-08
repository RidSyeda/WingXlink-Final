import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, Film, Lightbulb, SlidersHorizontal } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { Tabs } from '@/components/ui/Tabs'
import { JobCard } from '@/components/cards/JobCard'
import { ProjectCard } from '@/components/cards/ProjectCard'
import { PitchedProjectCard } from '@/components/cards/PitchedProjectCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { Tag } from '@/components/ui/Tag'
import { isJobOpen } from '@/data/jobs'
import { useJobsStore } from '@/store/jobsStore'
import { useProjectsStore } from '@/store/projectsStore'
import { usePitchedProjectsStore } from '@/store/pitchedProjectsStore'
import { DISCIPLINES } from '@/lib/constants'
import { useAuth } from '@/context/AuthContext'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import { useSavedProjects } from '@/hooks/useSavedProjects'
import type { ApplicationType, Discipline } from '@/types'

type Tab = 'jobs' | 'projects' | 'pitched'

const applicationTypeLabels: Record<ApplicationType, string> = {
  audition: 'Audition',
  portfolio: 'Portfolio / CV',
  standard: 'Standard',
}

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = (searchParams.get('tab') as Tab) || 'jobs'
  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '')
  const [location, setLocation] = useState(searchParams.get('location') ?? '')
  const [selectedDisciplines, setSelectedDisciplines] = useState<Discipline[]>(
    searchParams.get('discipline') ? [searchParams.get('discipline') as Discipline] : [],
  )
  const [selectedTypes, setSelectedTypes] = useState<ApplicationType[]>([])
  const [remoteOnly, setRemoteOnly] = useState(false)

  const { currentUser } = useAuth()
  const { savedJobIds, toggleSave } = useSavedJobs(currentUser?.role === 'talent' ? currentUser.id : undefined)
  const { savedProjectIds, toggleSave: toggleSaveProject } = useSavedProjects(currentUser?.role === 'talent' ? currentUser.id : undefined)
  const jobs = useJobsStore()
  const projects = useProjectsStore()
  const pitchedProjects = usePitchedProjectsStore()

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams)
    params.set('tab', next)
    setSearchParams(params)
  }

  function toggleDiscipline(d: Discipline) {
    setSelectedDisciplines((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
  }

  function toggleType(t: ApplicationType) {
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
  }

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (!isJobOpen(job)) return false
      if (keyword && !`${job.title} ${job.roleDescription}`.toLowerCase().includes(keyword.toLowerCase())) return false
      if (location && !job.location.toLowerCase().includes(location.toLowerCase())) return false
      if (selectedDisciplines.length && !job.disciplineRequirements.some((d) => selectedDisciplines.includes(d))) return false
      if (selectedTypes.length && !selectedTypes.includes(job.applicationType)) return false
      if (remoteOnly && !job.remote) return false
      return true
    })
  }, [keyword, location, selectedDisciplines, selectedTypes, remoteOnly])

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (keyword && !`${p.title} ${p.description}`.toLowerCase().includes(keyword.toLowerCase())) return false
      return true
    })
  }, [keyword])

  const filteredPitches = useMemo(() => {
    return pitchedProjects.filter((p) => {
      if (keyword && !`${p.title} ${p.description}`.toLowerCase().includes(keyword.toLowerCase())) return false
      return true
    })
  }, [keyword])

  return (
    <div>
      <PageHero
        eyebrow="Explore"
        title="Jobs, Projects & Pitched Projects"
        description="Browse standalone vacancies, productions currently underway, and early-stage ideas seeking support."
      />

      <div className="container-page pb-16 pt-10 sm:pb-20">
      <Tabs
        variant="pill"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'jobs', label: 'Jobs', count: jobs.filter((j) => isJobOpen(j)).length },
          { value: 'projects', label: 'Projects', count: projects.length },
          { value: 'pitched', label: 'Pitched Projects', count: pitchedProjects.length },
        ]}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="card-surface h-fit p-5 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-midnight-dark">
            <SlidersHorizontal size={16} /> Filters
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="filter-keyword" className="label-base">
                Keyword
              </label>
              <input id="filter-keyword" className="input-base" placeholder="Search title or description" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </div>

            {tab === 'jobs' && (
              <div>
                <label htmlFor="filter-location" className="label-base">
                  Location
                </label>
                <input id="filter-location" className="input-base" placeholder="City or Remote" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
            )}

            {tab === 'jobs' && (
              <div>
                <span className="label-base">Application type</span>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(applicationTypeLabels) as ApplicationType[]).map((t) => (
                    <Tag key={t} onClick={() => toggleType(t)} selected={selectedTypes.includes(t)}>
                      {applicationTypeLabels[t]}
                    </Tag>
                  ))}
                </div>
              </div>
            )}

            {tab === 'jobs' && (
              <label className="flex items-center gap-2 text-sm text-midnight-dark">
                <input type="checkbox" checked={remoteOnly} onChange={(e) => setRemoteOnly(e.target.checked)} className="h-4 w-4 rounded border-midnight/30 text-luster focus:ring-luster/30" />
                Remote only
              </label>
            )}

            {tab !== 'pitched' && (
              <div>
                <span className="label-base">Discipline</span>
                <div className="flex flex-wrap gap-2">
                  {DISCIPLINES.map((d) => (
                    <Tag key={d} onClick={() => toggleDiscipline(d)} selected={selectedDisciplines.includes(d)}>
                      {d}
                    </Tag>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        <div>
          {tab === 'jobs' &&
            (filteredJobs.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    saved={currentUser?.role === 'talent' ? savedJobIds.includes(job.id) : undefined}
                    onToggleSave={currentUser?.role === 'talent' ? toggleSave : undefined}
                  />
                ))}
              </div>
            ) : (
              <EmptyState icon={Briefcase} title="No jobs match your filters" description="Try widening your location or clearing a filter." />
            ))}

          {tab === 'projects' &&
            (filteredProjects.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProjects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    saved={currentUser?.role === 'talent' ? savedProjectIds.includes(p.id) : undefined}
                    onToggleSave={currentUser?.role === 'talent' ? toggleSaveProject : undefined}
                  />
                ))}
              </div>
            ) : (
              <EmptyState icon={Film} title="No projects match your search" />
            ))}

          {tab === 'pitched' &&
            (filteredPitches.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPitches.map((p) => (
                  <PitchedProjectCard key={p.id} pitch={p} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Lightbulb} title="No pitched projects match your search" />
            ))}
        </div>
      </div>
      </div>
    </div>
  )
}
