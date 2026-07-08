import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, CalendarClock, Film, Pencil, Plus, StopCircle, Trash2, Users, Workflow } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useJobPostings } from '@/hooks/useJobPostings'
import { useProjectPostings } from '@/hooks/useProjectPostings'
import { useApplicationsStore } from '@/store/applicationsStore'
import { usePipelineStore } from '@/store/pipelineStore'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/Button'
import { StatCard } from '@/components/ui/StatCard'
import { StatusPill } from '@/components/ui/StatusPill'
import { Modal } from '@/components/ui/Modal'
import { InputField, TextareaField } from '@/components/ui/FormField'
import { MultiAttachmentPicker } from '@/components/ui/AttachmentPicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate, formatDeadline } from '@/lib/format'
import { isJobOpen } from '@/data/jobs'
import type { Project } from '@/types'

export function Dashboard() {
  const { currentUser } = useAuth()
  const companyId = currentUser?.role === 'hiring-manager' ? currentUser.companyId : undefined
  const { jobs, updateJob, deleteJob } = useJobPostings(companyId)
  const { projects, updateProject, deleteProject } = useProjectPostings(currentUser?.id)
  const allApplications = useApplicationsStore()
  const pipeline = usePipelineStore()

  const [extendJobId, setExtendJobId] = useState<string | null>(null)
  const [newDeadline, setNewDeadline] = useState('')
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [projectDraft, setProjectDraft] = useState({ title: '', description: '', fundingRequest: '', startDate: '', endDate: '' })
  const [newAttachments, setNewAttachments] = useState<File[]>([])
  const [removedAttachmentNames, setRemovedAttachmentNames] = useState<string[]>([])

  if (!currentUser || currentUser.role !== 'hiring-manager') {
    return (
      <div className="container-page section-y text-center">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">The Hiring Dashboard is for hiring managers</h1>
        <Link to="/join/hiring-manager" className="mt-6 inline-block">
          <Button variant="primary">Create Hiring Manager Account</Button>
        </Link>
      </div>
    )
  }

  const jobIds = new Set(jobs.map((j) => j.id))
  const applicationsForMe = allApplications.filter((a) => jobIds.has(a.jobId))
  const inPipeline = pipeline.filter((c) => jobIds.has(c.jobId) && c.stage !== 'Rejected')
  const openJobsCount = jobs.filter((j) => j.status === 'open').length

  function openExtend(jobId: string, currentDeadlineValue: string) {
    setExtendJobId(jobId)
    setNewDeadline(currentDeadlineValue)
  }

  function confirmExtend() {
    if (extendJobId) updateJob(extendJobId, { deadline: newDeadline })
    setExtendJobId(null)
  }

  function openEditProject(project: Project) {
    setEditingProject(project)
    setProjectDraft({
      title: project.title,
      description: project.description,
      fundingRequest: project.fundingRequest ?? '',
      startDate: project.startDate,
      endDate: project.endDate,
    })
    setNewAttachments([])
    setRemovedAttachmentNames([])
  }

  async function saveProject() {
    if (!editingProject) return
    await updateProject(
      editingProject.id,
      { ...projectDraft, fundingRequest: projectDraft.fundingRequest || undefined },
      newAttachments,
      removedAttachmentNames,
    )
    setEditingProject(null)
  }

  return (
    <div>
      <PageHero
        eyebrow="Hiring"
        title="Hiring Dashboard"
        description={currentUser.role === 'hiring-manager' ? currentUser.organisation : undefined}
        actions={
          <>
            <Link to="/post-a-project">
              <Button variant="outline-light" icon={<Plus size={15} />}>
                Post a Project
              </Button>
            </Link>
            <Link to="/post-a-role">
              <Button variant="primary" icon={<Plus size={15} />}>
                Post a Role
              </Button>
            </Link>
          </>
        }
      />

      <div className="container-page pb-16 pt-10 sm:pb-20">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="Open Roles" value={openJobsCount} />
        <StatCard icon={Users} label="Applications Received" value={applicationsForMe.length} />
        <StatCard icon={Workflow} label="In Talent Pipeline" value={inPipeline.length} />
        <StatCard icon={Film} label="Active Projects" value={projects.length} />
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-xl font-semibold text-midnight-dark">Your Job Postings</h2>
        {jobs.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={Briefcase} title="You haven't posted a role yet" action={<Link to="/post-a-role"><Button size="sm">Post a Role</Button></Link>} />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {jobs.map((job) => {
              const applicantCount = allApplications.filter((a) => a.jobId === job.id).length
              return (
                <div key={job.id} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <Link to={`/jobs/${job.id}`} className="font-serif text-base font-semibold text-midnight-dark hover:text-luster-dark">
                      {job.title}
                    </Link>
                    <p className="text-sm text-midnight/55">
                      {applicantCount} applicant{applicantCount === 1 ? '' : 's'} · {formatDeadline(job.deadline)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={isJobOpen(job) ? 'Open' : 'Closed'} />
                    <Link to={`/hiring/jobs/${job.id}/edit`}>
                      <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<Pencil size={13} />}>
                        Edit
                      </Button>
                    </Link>
                    {job.status === 'open' && (
                      <>
                        <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<CalendarClock size={13} />} onClick={() => openExtend(job.id, job.deadline)}>
                          Extend
                        </Button>
                        <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<StopCircle size={13} />} onClick={() => updateJob(job.id, { status: 'closed' })}>
                          Stop Early
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="sm" className="border border-midnight/10 text-plum" icon={<Trash2 size={13} />} onClick={() => deleteJob(job.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-xl font-semibold text-midnight-dark">Your Projects</h2>
        {projects.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={Film} title="You haven't created a project yet" action={<Link to="/post-a-project"><Button size="sm">Post a Project</Button></Link>} />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {projects.map((project) => (
              <div key={project.id} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <Link to={`/projects/${project.id}`} className="font-serif text-base font-semibold text-midnight-dark hover:text-luster-dark">
                    {project.title}
                  </Link>
                  <p className="text-sm text-midnight/55">
                    {project.jobIds.length} role{project.jobIds.length === 1 ? '' : 's'} · {formatDate(project.startDate)} – {formatDate(project.endDate)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<Pencil size={13} />} onClick={() => openEditProject(project)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="border border-midnight/10 text-plum" icon={<Trash2 size={13} />} onClick={() => deleteProject(project.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal open={extendJobId !== null} onClose={() => setExtendJobId(null)} title="Extend Application Deadline" maxWidthClassName="max-w-sm">
        <InputField label="New deadline" type="date" value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setExtendJobId(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirmExtend}>
            Save
          </Button>
        </div>
      </Modal>

      <Modal open={editingProject !== null} onClose={() => setEditingProject(null)} title="Edit Project">
        <div className="space-y-4">
          <InputField label="Project title" value={projectDraft.title} onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })} />
          <TextareaField label="Description" rows={4} value={projectDraft.description} onChange={(e) => setProjectDraft({ ...projectDraft, description: e.target.value })} />
          <InputField label="Funding request" value={projectDraft.fundingRequest} onChange={(e) => setProjectDraft({ ...projectDraft, fundingRequest: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Start date" type="date" value={projectDraft.startDate} onChange={(e) => setProjectDraft({ ...projectDraft, startDate: e.target.value })} />
            <InputField label="End date" type="date" value={projectDraft.endDate} onChange={(e) => setProjectDraft({ ...projectDraft, endDate: e.target.value })} />
          </div>
          <MultiAttachmentPicker
            label="Attachments"
            files={newAttachments}
            onChange={setNewAttachments}
            existingNames={(editingProject?.attachments ?? []).map((a) => a.name).filter((name) => !removedAttachmentNames.includes(name))}
            onRemoveExisting={(name) => setRemovedAttachmentNames((prev) => [...prev, name])}
          />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setEditingProject(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveProject}>
            Save Changes
          </Button>
        </div>
      </Modal>
      </div>
    </div>
  )
}
