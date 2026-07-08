import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { JobCard } from '@/components/cards/JobCard'
import { ProfileCard } from '@/components/cards/ProfileCard'
import { HeroProductionCard } from '@/components/HeroProductionCard'
import { AvatarCluster } from '@/components/AvatarCluster'
import { isJobOpen } from '@/data/jobs'
import { useJobsStore } from '@/store/jobsStore'
import { useProjectsStore, getProjectById } from '@/store/projectsStore'
import { useProfilesStore } from '@/store/profilesStore'
import { usePitchedProjectsStore } from '@/store/pitchedProjectsStore'
import { DISCIPLINES } from '@/lib/constants'
import type { Discipline } from '@/types'

const exploreCategories = [
  {
    to: '/jobs?tab=jobs',
    title: 'Creative Jobs',
    description: 'Standalone vacancies and audition-based roles across film, TV, theatre, animation and games.',
    colorClass: 'bg-midnight-gradient',
  },
  {
    to: '/jobs?tab=projects',
    title: 'Projects',
    description: 'Productions already underway, each with one or more open roles attached.',
    colorClass: 'bg-plum-gradient',
  },
  {
    to: '/jobs?tab=pitched',
    title: 'Pitched Projects',
    description: 'Early-stage ideas from talent seeking funding, collaborators and industry support.',
    colorClass: 'bg-midnight-gradient',
  },
]

const workflowSteps = [
  { title: 'Post or discover', description: 'Hiring managers post standalone jobs or roles tied to a production; talent discovers them through Explore or their Home feed.' },
  { title: 'Apply or audition', description: 'Talent submits a portfolio, CV, or completes an audition workflow depending on the role.' },
  { title: 'Review candidates', description: 'Hiring managers review applications with a swipe-based interface: Reject, Accept, Maybe, or Fast Track.' },
  { title: 'Progress through the pipeline', description: 'Shortlisted candidates move through Callback, Offer and Hired, with automatic status notifications throughout.' },
]

type Audience = 'talent' | 'hiring-manager'

function AudienceToggle({ audience, onChange }: { audience: Audience; onChange: (a: Audience) => void }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-panel">
      <Button type="button" variant={audience === 'talent' ? 'primary' : 'ghost'} size="sm" onClick={() => onChange('talent')}>
        I&rsquo;m Talent
      </Button>
      <Button type="button" variant={audience === 'hiring-manager' ? 'primary' : 'ghost'} size="sm" onClick={() => onChange('hiring-manager')}>
        I&rsquo;m Hiring
      </Button>
    </div>
  )
}

interface HeroSlide {
  to: string
  title: string
  synopsis: string
  location: string
  roles: string[]
  deadline?: string
}

export function Landing() {
  const [audience, setAudience] = useState<Audience>('talent')
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null)

  const allOpenJobs = useJobsStore().filter((j) => isJobOpen(j))
  const projects = useProjectsStore()
  const talentProfiles = useProfilesStore().filter((p) => p.role === 'talent')
  const pitchedProjects = usePitchedProjectsStore()

  const openJobs = selectedDiscipline
    ? allOpenJobs.filter((j) => j.disciplineRequirements.includes(selectedDiscipline))
    : allOpenJobs

  const heroSlides: HeroSlide[] = []
  const byProject = new Map<string, typeof openJobs>()
  for (const job of openJobs) {
    if (!job.projectId) continue
    const group = byProject.get(job.projectId) ?? []
    group.push(job)
    byProject.set(job.projectId, group)
  }
  for (const [projectId, jobsInProject] of byProject) {
    const project = getProjectById(projectId)
    if (!project) continue
    const earliestDeadline = jobsInProject.reduce((min, j) => (j.deadline < min ? j.deadline : min), jobsInProject[0].deadline)
    heroSlides.push({
      to: `/projects/${project.id}`,
      title: project.title,
      synopsis: project.description,
      location: jobsInProject[0].location,
      roles: jobsInProject.map((j) => j.title),
      deadline: earliestDeadline,
    })
  }
  for (const job of openJobs) {
    if (job.projectId) continue
    heroSlides.push({
      to: `/jobs/${job.id}`,
      title: job.title,
      synopsis: job.roleDescription,
      location: job.location,
      roles: [],
      deadline: job.deadline,
    })
  }

  return (
    <div>
      {audience === 'talent' ? (
        <section className="section-y bg-white">
          <div className="container-page">
            <div className="flex justify-center">
              <AudienceToggle audience={audience} onChange={setAudience} />
            </div>
            <div className="mx-auto mt-8 max-w-2xl text-center">
              <span className="eyebrow justify-center">Endless creative opportunities</span>
              <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.1] sm:text-5xl">
                Explore <span className="text-luster">{allOpenJobs.length}</span> open jobs
              </h1>
              <p className="mt-4 text-base leading-relaxed text-midnight/65 sm:text-lg">
                Casting calls, creative roles, auditions, and project opportunities built for actors, voice artists,
                writers, crew, and emerging creatives.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {DISCIPLINES.map((d) => (
                <Tag key={d} selected={selectedDiscipline === d} onClick={() => setSelectedDiscipline(selectedDiscipline === d ? null : d)}>
                  {d}
                </Tag>
              ))}
              <Link to="/jobs">
                <Tag variant="outline">Browse All Jobs</Tag>
              </Link>
            </div>

            {heroSlides.length > 0 ? (
              <div className="mt-10 flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2">
                {heroSlides.map((slide) => (
                  <HeroProductionCard key={slide.to} {...slide} />
                ))}
              </div>
            ) : (
              <p className="mt-10 text-center text-sm text-midnight/55">
                No open roles in this discipline right now — try another, or browse all jobs.
              </p>
            )}
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden bg-midnight-gradient py-16 sm:py-24">
          <AvatarCluster names={talentProfiles.map((p) => p.fullName)} className="hidden sm:block" />
          <div className="container-page relative z-10">
            <div className="flex justify-center">
              <AudienceToggle audience={audience} onChange={setAudience} />
            </div>
            <div className="mx-auto mt-8 max-w-2xl text-center">
              <span className="eyebrow justify-center bg-caramel/20 px-3 py-1 text-caramel">Built for the creative industry</span>
              <h1 className="mt-3 font-serif text-4xl font-semibold text-white sm:text-5xl">
                Find exceptional <span className="text-caramel">creative talent</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
                Post standalone jobs or productions, review candidates with a swipe-based pipeline, and discover
                creatives already active on WingXLink.
              </p>
            </div>

            <dl className="mx-auto mt-10 grid max-w-md grid-cols-2 gap-6 text-center">
              <div>
                <dt className="font-serif text-2xl font-semibold text-white">Free</dt>
                <dd className="mt-1 text-xs font-medium text-white/60">forever for talent</dd>
              </div>
              <div>
                <dt className="font-serif text-2xl font-semibold text-white">{talentProfiles.length}+</dt>
                <dd className="mt-1 text-xs font-medium text-white/60">creative profiles</dd>
              </div>
              <div>
                <dt className="font-serif text-2xl font-semibold text-white">{projects.length}+</dt>
                <dd className="mt-1 text-xs font-medium text-white/60">active productions</dd>
              </div>
              <div>
                <dt className="font-serif text-2xl font-semibold text-white">{pitchedProjects.length}+</dt>
                <dd className="mt-1 text-xs font-medium text-white/60">pitched projects seeking support</dd>
              </div>
            </dl>

            <div className="mt-10 flex justify-center">
              <Link to="/post-a-role">
                <Button variant="primary" size="lg">
                  Post a Job
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section-y bg-white">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Explore the platform</span>
            <h2 className="mt-3 font-serif text-3xl font-semibold">Three ways to find your next opportunity</h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {exploreCategories.map((cat) => (
              <Link key={cat.title} to={cat.to} className="card-surface card-surface-hover group overflow-hidden">
                <div className={['h-24', cat.colorClass].join(' ')} />
                <div className="p-6">
                  <h3 className="font-serif text-lg font-semibold text-midnight-dark group-hover:text-luster-dark">{cat.title}</h3>
                  <p className="mt-2 text-sm text-midnight/65">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-aspire/10">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Live opportunities</span>
              <h2 className="mt-3 font-serif text-3xl font-semibold">Featured creative jobs</h2>
            </div>
            <Link to="/jobs" className="text-sm font-semibold text-luster-dark hover:text-luster">
              View all jobs &rarr;
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {allOpenJobs.slice(0, 6).map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Meet the talent</span>
              <h2 className="mt-3 font-serif text-3xl font-semibold">Audition-ready creative professionals</h2>
            </div>
            <Link to="/network" className="text-sm font-semibold text-luster-dark hover:text-luster">
              Discover creatives &rarr;
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {talentProfiles.slice(0, 4).map((profile) => (
              <ProfileCard key={profile.id} profile={profile} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-midnight text-white">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow bg-caramel/20 px-3 py-1 text-caramel">How it works</span>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-white">From application to hired</h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((step, i) => (
              <div key={step.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-luster text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-serif text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-plum-gradient">
        <div className="container-page flex flex-col items-center gap-6 text-center">
          <h2 className="font-serif text-3xl font-semibold text-white sm:text-4xl">Ready to find your next role — or your next hire?</h2>
          <p className="max-w-xl text-white/75">
            Join a growing community of actors, crew, writers and hiring teams building the future of creative work.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/join/talent">
              <Button variant="primary" size="lg">
                Join as Talent
              </Button>
            </Link>
            <Link to="/join/hiring-manager">
              <Button variant="outline-light" size="lg">
                Post a Role
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
