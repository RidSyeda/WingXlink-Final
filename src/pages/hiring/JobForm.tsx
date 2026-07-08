import { useState } from 'react'
import type { FormEvent } from 'react'
import { InputField, SelectField, TextareaField } from '@/components/ui/FormField'
import { Combobox } from '@/components/ui/Combobox'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { DISCIPLINES } from '@/lib/constants'
import { UK_LOCATIONS } from '@/lib/ukLocations'
import type { JobDraft } from '@/hooks/useJobPostings'
import type { ApplicationType, Discipline, Job, Project } from '@/types'

interface JobFormProps {
  initialJob?: Job
  projects: Project[]
  submitLabel: string
  onSubmit: (draft: JobDraft) => void
  onCancel: () => void
}

export function JobForm({ initialJob, projects, submitLabel, onSubmit, onCancel }: JobFormProps) {
  const [title, setTitle] = useState(initialJob?.title ?? '')
  const [productionType, setProductionType] = useState(initialJob?.productionType ?? '')
  const [roleDescription, setRoleDescription] = useState(initialJob?.roleDescription ?? '')
  const [requirementsText, setRequirementsText] = useState(initialJob?.requirements.join('\n') ?? '')
  const [disciplines, setDisciplines] = useState<Discipline[]>(initialJob?.disciplineRequirements ?? [])
  const [applicationType, setApplicationType] = useState<ApplicationType>(initialJob?.applicationType ?? 'standard')
  const [auditionSkillsText, setAuditionSkillsText] = useState(initialJob?.auditionSkills?.join(', ') ?? '')
  const [auditionRequirements, setAuditionRequirements] = useState(initialJob?.auditionRequirements ?? '')
  const [openingDate, setOpeningDate] = useState(initialJob?.openingDate ?? '')
  const [deadline, setDeadline] = useState(initialJob?.deadline ?? '')
  const [projectId, setProjectId] = useState(initialJob?.projectId ?? '')
  const [location, setLocation] = useState(initialJob?.location ?? '')
  const [remote, setRemote] = useState(initialJob?.remote ?? false)
  const [compensation, setCompensation] = useState(initialJob?.compensation ?? '')

  function toggleDiscipline(d: Discipline) {
    setDisciplines((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit({
      title,
      productionType,
      roleDescription,
      requirements: requirementsText.split('\n').map((r) => r.trim()).filter(Boolean),
      disciplineRequirements: disciplines,
      applicationType,
      auditionSkills: applicationType === 'audition' ? auditionSkillsText.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      auditionRequirements: applicationType === 'audition' ? auditionRequirements : undefined,
      openingDate,
      deadline,
      projectId: projectId || undefined,
      location,
      remote,
      compensation,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="card-surface mt-8 space-y-5 p-6 sm:p-8">
      <InputField label="Job title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lead Role — Coastal Drama Feature" />
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label="Production type" required value={productionType} onChange={(e) => setProductionType(e.target.value)} placeholder="Feature Film, Documentary..." />
        <SelectField label="Link to a project" value={projectId} onChange={(e) => setProjectId(e.target.value)} hint="Optional — leave blank for a standalone job.">
          <option value="">Standalone job</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </SelectField>
      </div>

      <TextareaField label="Role description" required value={roleDescription} onChange={(e) => setRoleDescription(e.target.value)} rows={4} />
      <TextareaField
        label="Requirements"
        required
        value={requirementsText}
        onChange={(e) => setRequirementsText(e.target.value)}
        rows={3}
        hint="One requirement per line."
      />

      <div>
        <span className="label-base">
          Discipline requirements <span className="text-plum">*</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {DISCIPLINES.map((d) => (
            <Tag key={d} onClick={() => toggleDiscipline(d)} selected={disciplines.includes(d)}>
              {d}
            </Tag>
          ))}
        </div>
      </div>

      <SelectField label="Application type" required value={applicationType} onChange={(e) => setApplicationType(e.target.value as ApplicationType)}>
        <option value="standard">Standard application</option>
        <option value="portfolio">Portfolio / CV required</option>
        <option value="audition">Audition required</option>
      </SelectField>

      {applicationType === 'audition' && (
        <div className="space-y-4 rounded-xl bg-caramel/15 p-4">
          <InputField label="Audition skills" value={auditionSkillsText} onChange={(e) => setAuditionSkillsText(e.target.value)} hint="Comma-separated." placeholder="Naturalistic drama, Regional accent" />
          <TextareaField label="Audition requirements" value={auditionRequirements} onChange={(e) => setAuditionRequirements(e.target.value)} rows={2} placeholder="Submit a 90-second self-tape..." />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label="Application opening date" type="date" required value={openingDate} onChange={(e) => setOpeningDate(e.target.value)} />
        <InputField label="Application deadline" type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Combobox label="Location" required value={location} onChange={setLocation} options={UK_LOCATIONS} placeholder="City, Country or Remote" />
        <InputField label="Compensation" required value={compensation} onChange={(e) => setCompensation(e.target.value)} placeholder="$500/day" />
      </div>

      <label className="flex items-center gap-2 text-sm text-midnight-dark">
        <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="h-4 w-4 rounded border-midnight/30 text-luster focus:ring-luster/30" />
        This role can be performed remotely
      </label>

      <div className="flex justify-end gap-3 border-t border-midnight/8 pt-5">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
