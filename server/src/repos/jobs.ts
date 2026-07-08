import { db } from '../db.js'
import { newId } from '../lib/ids.js'

interface JobRow {
  id: string
  title: string
  production_type: string
  role_description: string
  requirements: string
  discipline_requirements: string
  application_type: 'audition' | 'portfolio' | 'standard'
  audition_skills: string | null
  audition_requirements: string | null
  opening_date: string
  deadline: string
  project_id: string | null
  hiring_manager_id: string
  company_id: string
  location: string
  remote: number
  compensation: string
  status: 'open' | 'closed'
  created_at: string
}

function serializeJob(row: JobRow) {
  return {
    id: row.id,
    title: row.title,
    productionType: row.production_type,
    roleDescription: row.role_description,
    requirements: JSON.parse(row.requirements),
    disciplineRequirements: JSON.parse(row.discipline_requirements),
    applicationType: row.application_type,
    auditionSkills: row.audition_skills ? JSON.parse(row.audition_skills) : undefined,
    auditionRequirements: row.audition_requirements ?? undefined,
    openingDate: row.opening_date,
    deadline: row.deadline,
    projectId: row.project_id ?? undefined,
    hiringManagerId: row.hiring_manager_id,
    companyId: row.company_id,
    location: row.location,
    remote: !!row.remote,
    compensation: row.compensation,
    status: row.status,
    createdAt: row.created_at,
  }
}

export function getAllJobs() {
  const rows = db.prepare('SELECT * FROM jobs ORDER BY created_at DESC').all() as JobRow[]
  return rows.map(serializeJob)
}

export function getJobById(id: string) {
  const row = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as JobRow | undefined
  return row ? serializeJob(row) : undefined
}

export function getJobsByHiringManager(hiringManagerId: string) {
  const rows = db.prepare('SELECT * FROM jobs WHERE hiring_manager_id = ? ORDER BY created_at DESC').all(hiringManagerId) as JobRow[]
  return rows.map(serializeJob)
}

export interface JobInput {
  title: string
  productionType: string
  roleDescription: string
  requirements: string[]
  disciplineRequirements: string[]
  applicationType: 'audition' | 'portfolio' | 'standard'
  auditionSkills?: string[]
  auditionRequirements?: string
  openingDate: string
  deadline: string
  projectId?: string
  location: string
  remote: boolean
  compensation: string
}

export function createJob(hiringManagerId: string, companyId: string, input: JobInput) {
  const id = newId('job')
  db.prepare(
    `INSERT INTO jobs (id, title, production_type, role_description, requirements, discipline_requirements, application_type, audition_skills, audition_requirements, opening_date, deadline, project_id, hiring_manager_id, company_id, location, remote, compensation)
     VALUES (@id, @title, @productionType, @roleDescription, @requirements, @disciplineRequirements, @applicationType, @auditionSkills, @auditionRequirements, @openingDate, @deadline, @projectId, @hiringManagerId, @companyId, @location, @remote, @compensation)`,
  ).run({
    id,
    title: input.title,
    productionType: input.productionType,
    roleDescription: input.roleDescription,
    requirements: JSON.stringify(input.requirements),
    disciplineRequirements: JSON.stringify(input.disciplineRequirements),
    applicationType: input.applicationType,
    auditionSkills: input.auditionSkills ? JSON.stringify(input.auditionSkills) : null,
    auditionRequirements: input.auditionRequirements ?? null,
    openingDate: input.openingDate,
    deadline: input.deadline,
    projectId: input.projectId ?? null,
    hiringManagerId,
    companyId,
    location: input.location,
    remote: input.remote ? 1 : 0,
    compensation: input.compensation,
  })
  return getJobById(id)!
}

const JOB_COLUMN_MAP: Record<string, string> = {
  title: 'title',
  productionType: 'production_type',
  roleDescription: 'role_description',
  applicationType: 'application_type',
  auditionRequirements: 'audition_requirements',
  openingDate: 'opening_date',
  deadline: 'deadline',
  projectId: 'project_id',
  location: 'location',
  compensation: 'compensation',
  status: 'status',
}
const JOB_JSON_COLUMN_MAP: Record<string, string> = {
  requirements: 'requirements',
  disciplineRequirements: 'discipline_requirements',
  auditionSkills: 'audition_skills',
}

export function updateJob(id: string, patch: Record<string, unknown>) {
  const sets: string[] = []
  const params: Record<string, unknown> = { id }

  for (const [key, value] of Object.entries(patch)) {
    if (key === 'remote') {
      sets.push('remote = @remote')
      params.remote = value ? 1 : 0
    } else if (JOB_COLUMN_MAP[key]) {
      sets.push(`${JOB_COLUMN_MAP[key]} = @${JOB_COLUMN_MAP[key]}`)
      params[JOB_COLUMN_MAP[key]] = value
    } else if (JOB_JSON_COLUMN_MAP[key]) {
      sets.push(`${JOB_JSON_COLUMN_MAP[key]} = @${JOB_JSON_COLUMN_MAP[key]}`)
      params[JOB_JSON_COLUMN_MAP[key]] = value == null ? null : JSON.stringify(value)
    }
  }

  if (sets.length > 0) {
    db.prepare(`UPDATE jobs SET ${sets.join(', ')} WHERE id = @id`).run(params)
  }
  return getJobById(id)
}

export function deleteJob(id: string) {
  db.prepare('DELETE FROM jobs WHERE id = ?').run(id)
}
