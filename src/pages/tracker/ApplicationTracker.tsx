import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, ClipboardList, Film, Undo2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApplications } from '@/hooks/useApplications'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import { useSavedProjects } from '@/hooks/useSavedProjects'
import { useJobsStore } from '@/store/jobsStore'
import { useProjectsStore } from '@/store/projectsStore'
import { getProfileById } from '@/data/profiles'
import { PageHero } from '@/components/layout/PageHero'
import { Tabs } from '@/components/ui/Tabs'
import { StatusPill } from '@/components/ui/StatusPill'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/lib/format'

type Tab = 'applications' | 'savedJobs' | 'savedProjects'

export function ApplicationTracker() {
  const { currentUser } = useAuth()
  const [tab, setTab] = useState<Tab>('applications')
  const { applications, withdrawApplication } = useApplications(currentUser?.id)
  const { savedJobIds, toggleSave: toggleSaveJob } = useSavedJobs(currentUser?.id)
  const { savedProjectIds, toggleSave: toggleSaveProject } = useSavedProjects(currentUser?.id)
  const jobs = useJobsStore()
  const projects = useProjectsStore()
  const jobsById = new Map(jobs.map((j) => [j.id, j]))
  const projectsById = new Map(projects.map((p) => [p.id, p]))

  if (!currentUser) return null

  const activeApplications = applications.filter((a) => !a.withdrawn)
  const withdrawnApplications = applications.filter((a) => a.withdrawn)

  return (
    <div>
      <PageHero
        eyebrow="Talent"
        title="Application Tracker"
        description="Monitor every application you've submitted, and manage the jobs and projects you've saved for later."
      />

      <div className="container-page pb-16 pt-10 sm:pb-20">
      <Tabs
        variant="pill"
        value={tab}
        onChange={(v) => setTab(v as Tab)}
        items={[
          { value: 'applications', label: 'My Applications', count: activeApplications.length },
          { value: 'savedJobs', label: 'Saved Jobs', count: savedJobIds.length },
          { value: 'savedProjects', label: 'Saved Projects', count: savedProjectIds.length },
        ]}
      />

      <div className="mt-6">
        {tab === 'applications' &&
          (activeApplications.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No applications yet" description="Jobs you apply to will appear here so you can track their progress." action={<Link to="/jobs"><Button size="sm">Browse Jobs</Button></Link>} />
          ) : (
            <div className="space-y-3">
              {activeApplications
                .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
                .map((app) => {
                  const job = jobsById.get(app.jobId)
                  if (!job) return null
                  const poster = getProfileById(job.hiringManagerId)
                  const orgName = poster?.role === 'hiring-manager' ? poster.organisation : poster?.fullName
                  const canWithdraw = app.status !== 'Hired' && app.status !== 'Rejected'
                  return (
                    <div key={app.id} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                      <div>
                        <Link to={`/jobs/${job.id}`} className="font-serif text-base font-semibold text-midnight-dark hover:text-luster-dark">
                          {job.title}
                        </Link>
                        <p className="text-sm text-midnight/55">{orgName} · Applied {formatDate(app.appliedAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusPill status={app.status} />
                        {canWithdraw && (
                          <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<Undo2 size={14} />} onClick={() => withdrawApplication(app.id)}>
                            Withdraw
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
            </div>
          ))}

        {tab === 'savedJobs' &&
          (savedJobIds.length === 0 ? (
            <EmptyState icon={Bookmark} title="No saved jobs yet" description="Save roles you're interested in to revisit them later." action={<Link to="/jobs"><Button size="sm">Browse Jobs</Button></Link>} />
          ) : (
            <div className="space-y-3">
              {savedJobIds.map((jobId) => {
                const job = jobsById.get(jobId)
                if (!job) return null
                const poster = getProfileById(job.hiringManagerId)
                const orgName = poster?.role === 'hiring-manager' ? poster.organisation : poster?.fullName
                return (
                  <div key={jobId} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <Link to={`/jobs/${job.id}`} className="font-serif text-base font-semibold text-midnight-dark hover:text-luster-dark">
                        {job.title}
                      </Link>
                      <p className="text-sm text-midnight/55">{orgName} · {job.location}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link to={`/jobs/${job.id}`}>
                        <Button variant="secondary" size="sm">
                          View Role
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" className="border border-midnight/10" onClick={() => toggleSaveJob(jobId)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}

        {tab === 'savedProjects' &&
          (savedProjectIds.length === 0 ? (
            <EmptyState icon={Film} title="No saved projects yet" description="Save productions you're interested in to revisit them later." action={<Link to="/jobs?tab=projects"><Button size="sm">Browse Projects</Button></Link>} />
          ) : (
            <div className="space-y-3">
              {savedProjectIds.map((projectId) => {
                const project = projectsById.get(projectId)
                if (!project) return null
                const creator = getProfileById(project.creatorId)
                const orgName = creator?.role === 'hiring-manager' ? creator.organisation : creator?.fullName
                return (
                  <div key={projectId} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <Link to={`/projects/${project.id}`} className="font-serif text-base font-semibold text-midnight-dark hover:text-luster-dark">
                        {project.title}
                      </Link>
                      <p className="text-sm text-midnight/55">{orgName} · {project.jobIds.length} role{project.jobIds.length === 1 ? '' : 's'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link to={`/projects/${project.id}`}>
                        <Button variant="secondary" size="sm">
                          View Project
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" className="border border-midnight/10" onClick={() => toggleSaveProject(projectId)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}

        {withdrawnApplications.length > 0 && tab === 'applications' && (
          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold text-midnight/55">Withdrawn</h2>
            <div className="space-y-2 opacity-70">
              {withdrawnApplications.map((app) => {
                const job = jobsById.get(app.jobId)
                if (!job) return null
                return (
                  <div key={app.id} className="flex items-center justify-between rounded-xl border border-dashed border-midnight/15 px-5 py-3 text-sm">
                    <span className="text-midnight-dark">{job.title}</span>
                    <span className="text-midnight/50">Withdrawn</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}
