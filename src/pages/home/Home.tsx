import { Link } from 'react-router-dom'
import { Award, ClipboardList, Eye, Heart, MessageSquare, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { isJobOpen } from '@/data/jobs'
import { useJobsStore } from '@/store/jobsStore'
import { useProjectsStore } from '@/store/projectsStore'
import { usePitchedProjectsStore } from '@/store/pitchedProjectsStore'
import { useFollowingIds } from '@/store/networkStore'
import { useApplications } from '@/hooks/useApplications'
import { JobCard } from '@/components/cards/JobCard'
import { ProjectCard } from '@/components/cards/ProjectCard'
import { PitchedProjectCard } from '@/components/cards/PitchedProjectCard'
import { ProfileCard } from '@/components/cards/ProfileCard'
import { PageHero } from '@/components/layout/PageHero'
import { Avatar } from '@/components/ui/Avatar'
import { StatCard } from '@/components/ui/StatCard'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { timeAgo } from '@/lib/format'
import type { ActivityPost, Profile } from '@/types'

interface FeedPost extends ActivityPost {
  author: Profile
}

const FEED_SIZE = 6

export function Home() {
  const { currentUser, allKnownProfiles } = useAuth()
  const jobs = useJobsStore()
  const projects = useProjectsStore()
  const pitchedProjects = usePitchedProjectsStore()
  const followingIds = useFollowingIds()
  const { applications } = useApplications(currentUser?.id)
  if (!currentUser) return null

  const activeApplications = applications.filter((a) => !a.withdrawn).length

  const openJobs = jobs.filter((j) => isJobOpen(j))
  const recommendedJobs = [
    ...openJobs.filter((j) => j.disciplineRequirements.includes(currentUser.discipline)),
    ...openJobs.filter((j) => !j.disciplineRequirements.includes(currentUser.discipline)),
  ].slice(0, 4)

  const suggestedPeople = allKnownProfiles
    .filter((p) => p.id !== currentUser.id && p.role !== currentUser.role)
    .slice(0, 3)

  const followingSet = new Set(followingIds)
  const sortByRecency = (a: FeedPost, b: FeedPost) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  const followedPosts: FeedPost[] = allKnownProfiles
    .filter((p) => followingSet.has(p.id))
    .flatMap((p) => p.activity.map((post) => ({ ...post, author: p })))
    .sort(sortByRecency)
  const isFollowingAnyone = followingSet.size > 0

  const feedPosts: FeedPost[] =
    followedPosts.length >= FEED_SIZE
      ? followedPosts.slice(0, FEED_SIZE)
      : [
          ...followedPosts,
          ...allKnownProfiles
            .filter((p) => !followingSet.has(p.id))
            .flatMap((p) => p.activity.map((post) => ({ ...post, author: p })))
            .sort(sortByRecency),
        ].slice(0, FEED_SIZE)

  return (
    <div>
      <PageHero
        eyebrow="Home"
        title={`Welcome back, ${currentUser.fullName.split(' ')[0]}`}
        description={`Curated for ${currentUser.discipline} · ${currentUser.interests.slice(0, 3).join(', ')}`}
      />

      <div className="bg-aspire/10">
      <div className="container-page pb-16 pt-10 sm:pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Eye} label="Profile Views" value={currentUser.profileViews} />
          <StatCard icon={Users} label="Connections" value={currentUser.connections} />
          <StatCard icon={ClipboardList} label="Active Applications" value={activeApplications} />
          <StatCard icon={Award} label="Credits" value={currentUser.credits} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
          <div className="space-y-8">
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-midnight-dark">Recommended for you</h2>
                <Link to="/jobs" className="text-sm font-semibold text-luster-dark hover:text-luster">
                  See all
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {recommendedJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-4 font-serif text-xl font-semibold text-midnight-dark">
                {isFollowingAnyone ? 'From your network' : 'Discover the community'}
              </h2>
              <div className="space-y-4">
                {feedPosts.map((post) => (
                  <div key={post.id} className="card-surface p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={post.author.fullName} size="sm" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Link to={`/profile/${post.author.id}`} className="text-sm font-semibold text-midnight-dark hover:text-luster-dark">
                            {post.author.fullName}
                          </Link>
                          <VerifiedBadge verified={post.author.verified} />
                        </div>
                        <p className="text-xs text-midnight/50">{post.author.headline} · {timeAgo(post.createdAt)}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-midnight-dark/85">{post.content}</p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-midnight/50">
                      <span className="inline-flex items-center gap-1"><Heart size={13} /> {post.likes}</span>
                      <span className="inline-flex items-center gap-1"><MessageSquare size={13} /> {post.comments}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-midnight-dark">Projects in motion</h2>
                <Link to="/jobs?tab=projects" className="text-sm font-semibold text-luster-dark hover:text-luster">
                  See all
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {projects.slice(0, 2).map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-midnight-dark">Pitched projects gaining traction</h2>
                <Link to="/jobs?tab=pitched" className="text-sm font-semibold text-luster-dark hover:text-luster">
                  See all
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {pitchedProjects.slice(0, 2).map((p) => (
                  <PitchedProjectCard key={p.id} pitch={p} />
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <h2 className="font-serif text-lg font-semibold text-midnight-dark">Suggested for you</h2>
            {suggestedPeople.map((p) => (
              <ProfileCard key={p.id} profile={p} />
            ))}
          </aside>
        </div>
      </div>
      </div>
    </div>
  )
}
