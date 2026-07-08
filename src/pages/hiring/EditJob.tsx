import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useJobPostings } from '@/hooks/useJobPostings'
import { useProjectPostings } from '@/hooks/useProjectPostings'
import { JobForm } from './JobForm'

export function EditJob() {
  const { jobId } = useParams()
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const companyId = currentUser?.role === 'hiring-manager' ? currentUser.companyId : undefined
  const { jobs, updateJob } = useJobPostings(companyId)
  const { projects } = useProjectPostings(currentUser?.id)

  const job = jobs.find((j) => j.id === jobId)

  if (!currentUser || currentUser.role !== 'hiring-manager' || !job) {
    return <Navigate to="/hiring/dashboard" replace />
  }

  return (
    <div className="container-page section-y max-w-3xl">
      <span className="eyebrow">Hiring</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Edit Role</h1>
      <p className="mt-2 text-midnight/65">Update the details for “{job.title}”.</p>

      <JobForm
        initialJob={job}
        projects={projects}
        submitLabel="Save Changes"
        onCancel={() => navigate('/hiring/dashboard')}
        onSubmit={async (draft) => {
          await updateJob(job.id, draft)
          navigate('/hiring/dashboard')
        }}
      />
    </div>
  )
}
