import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useProjectPostings } from '@/hooks/useProjectPostings'
import { InputField, TextareaField } from '@/components/ui/FormField'
import { Button } from '@/components/ui/Button'
import { MultiAttachmentPicker } from '@/components/ui/AttachmentPicker'

export function PostProject() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const { createProject } = useProjectPostings(currentUser?.id)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [fundingRequest, setFundingRequest] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [allocateCapitalEnabled, setAllocateCapitalEnabled] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])

  if (!currentUser || currentUser.role !== 'hiring-manager') {
    return (
      <div className="container-page section-y text-center">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">Sign in as a hiring manager to post a project</h1>
        <Link to="/join/hiring-manager" className="mt-6 inline-block">
          <Button variant="primary">Create Hiring Manager Account</Button>
        </Link>
      </div>
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const project = await createProject(
      {
        title,
        description,
        fundingRequest: fundingRequest || undefined,
        startDate,
        endDate,
        allocateCapitalEnabled,
      },
      attachments,
    )
    navigate(`/projects/${project.id}`)
  }

  return (
    <div className="container-page section-y max-w-3xl">
      <span className="eyebrow">Hiring</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Post a Project</h1>
      <p className="mt-2 text-midnight/65">
        Create a production first — you can add job vacancies to it at any time, before or during recruitment.
      </p>

      <form onSubmit={handleSubmit} className="card-surface mt-8 space-y-5 p-6 sm:p-8">
        <InputField label="Project title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Meridian Winter Feature" />
        <TextareaField label="Description" required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        <InputField
          label="Funding request"
          value={fundingRequest}
          onChange={(e) => setFundingRequest(e.target.value)}
          hint="Optional — leave blank if the production is already funded."
          placeholder="$45,000 gap financing"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField label="Start date" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <InputField label="End date" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>

        <MultiAttachmentPicker
          label="Attachments"
          files={attachments}
          onChange={setAttachments}
          hint="Treatments, lookbooks, sizzle reels or other supporting documents for this production."
        />

        <label className="flex items-start gap-2.5 rounded-xl bg-caramel/15 p-4 text-sm text-midnight-dark">
          <input
            type="checkbox"
            checked={allocateCapitalEnabled}
            onChange={(e) => setAllocateCapitalEnabled(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-midnight/30 text-luster focus:ring-luster/30"
          />
          <span>
            <span className="font-semibold">Enable Allocate Capital</span> — allow talent to financially support this
            production while expressing interest. Shown as a frontend demonstration only.
          </span>
        </label>

        <div className="flex justify-end gap-3 border-t border-midnight/8 pt-5">
          <Button type="button" variant="ghost" onClick={() => navigate('/hiring/dashboard')}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Create Project
          </Button>
        </div>
      </form>
    </div>
  )
}
