import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useJobPostings } from '@/hooks/useJobPostings'
import { useProjectPostings } from '@/hooks/useProjectPostings'
import { Button } from '@/components/ui/Button'
import { JobForm } from './JobForm'

export function PostJob() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const companyId = currentUser?.role === 'hiring-manager' ? currentUser.companyId : undefined
  const { createJob } = useJobPostings(companyId)
  const { projects } = useProjectPostings(currentUser?.id)

  if (!currentUser || currentUser.role !== 'hiring-manager') {
    return (
      <div className="container-page section-y text-center">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">Sign in as a hiring manager to post a role</h1>
        <p className="mt-2 text-midnight/60">Create a hiring manager account to post standalone jobs or roles linked to a production.</p>
        <Link to="/join/hiring-manager" className="mt-6 inline-block">
          <Button variant="primary">Create Hiring Manager Account</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container-page section-y max-w-3xl">
      <span className="eyebrow">Hiring</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Post a Role</h1>
      <p className="mt-2 text-midnight/65">Create a standalone job or attach it to one of your existing productions.</p>

      <JobForm
        projects={projects}
        submitLabel="Publish Role"
        onCancel={() => navigate('/hiring/dashboard')}
        onSubmit={async (draft) => {
          const job = await createJob(draft)
          navigate(`/jobs/${job.id}`)
        }}
      />
    </div>
  )
}
