import { db } from '../db.js'
import { newId } from '../lib/ids.js'

interface ProfileRow {
  id: string
  role: 'talent' | 'hiring-manager'
  full_name: string
  email: string
  password_hash: string
  phone: string
  location: string
  headline: string
  discipline: string
  interests: string
  avatar_url: string
  cover_color: string
  verified: number
  profile_views: number
  connections: number
  credits: number
  bio: string
  skills: string
  organisation: string | null
  job_title: string | null
  company_id: string | null
}

function getPinnedWork(profileId: string) {
  const rows = db
    .prepare('SELECT * FROM portfolio_items WHERE profile_id = ? ORDER BY sort_order ASC, rowid ASC')
    .all(profileId) as any[]
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    type: r.type,
    description: r.description,
    mediaUrl: r.media_url,
    mediaKind: r.media_kind,
  }))
}

function getActivity(profileId: string) {
  const rows = db
    .prepare('SELECT * FROM activity_posts WHERE author_id = ? ORDER BY created_at DESC')
    .all(profileId) as any[]
  return rows.map((r) => ({
    id: r.id,
    authorId: r.author_id,
    content: r.content,
    imageUrl: r.image_url ?? undefined,
    createdAt: r.created_at,
    likes: r.likes,
    comments: r.comments,
  }))
}

function getExperience(profileId: string) {
  const rows = db.prepare('SELECT * FROM experience WHERE profile_id = ? ORDER BY rowid DESC').all(profileId) as any[]
  return rows.map((r) => ({
    id: r.id,
    role: r.role,
    production: r.production,
    startDate: r.start_date,
    endDate: r.end_date,
    experienceType: r.experience_type,
  }))
}

function getEducation(profileId: string) {
  const rows = db.prepare('SELECT * FROM education WHERE profile_id = ? ORDER BY rowid DESC').all(profileId) as any[]
  return rows.map((r) => ({ id: r.id, institution: r.institution, qualification: r.qualification, yearsAttended: r.years_attended }))
}

function getCredentials(profileId: string) {
  const rows = db.prepare('SELECT * FROM credentials WHERE profile_id = ? ORDER BY rowid DESC').all(profileId) as any[]
  return rows.map((r) => ({ id: r.id, title: r.title, issuer: r.issuer, year: r.year }))
}

export function serializeProfile(row: ProfileRow) {
  const base = {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    location: row.location,
    headline: row.headline,
    discipline: row.discipline,
    interests: JSON.parse(row.interests),
    avatarUrl: row.avatar_url,
    coverColor: row.cover_color,
    verified: !!row.verified,
    profileViews: row.profile_views,
    connections: row.connections,
    credits: row.credits,
    bio: row.bio,
    skills: JSON.parse(row.skills),
    pinnedWork: getPinnedWork(row.id),
    activity: getActivity(row.id),
    experience: getExperience(row.id),
    education: getEducation(row.id),
    credentials: getCredentials(row.id),
  }

  if (row.role === 'talent') {
    return { ...base, role: 'talent' as const }
  }
  return {
    ...base,
    role: 'hiring-manager' as const,
    organisation: row.organisation ?? '',
    jobTitle: row.job_title ?? '',
    companyId: row.company_id ?? '',
  }
}

export function getProfileRowById(id: string): ProfileRow | undefined {
  return db.prepare('SELECT * FROM profiles WHERE id = ?').get(id) as ProfileRow | undefined
}

export function getProfileRowByEmail(email: string): ProfileRow | undefined {
  return db.prepare('SELECT * FROM profiles WHERE lower(email) = lower(?)').get(email) as ProfileRow | undefined
}

export function getFullProfile(id: string) {
  const row = getProfileRowById(id)
  return row ? serializeProfile(row) : undefined
}

export function getAllProfiles() {
  const rows = db.prepare('SELECT * FROM profiles ORDER BY created_at ASC').all() as ProfileRow[]
  return rows.map(serializeProfile)
}

export interface CreateProfileInput {
  role: 'talent' | 'hiring-manager'
  fullName: string
  email: string
  passwordHash: string
  phone: string
  location: string
  headline: string
  discipline: string
  interests: string[]
  organisation?: string
  jobTitle?: string
  companyId?: string
}

export function createProfile(input: CreateProfileInput) {
  const id = newId(input.role === 'talent' ? 'u-t' : 'u-hm')
  db.prepare(
    `INSERT INTO profiles (id, role, full_name, email, password_hash, phone, location, headline, discipline, interests, organisation, job_title, company_id)
     VALUES (@id, @role, @fullName, @email, @passwordHash, @phone, @location, @headline, @discipline, @interests, @organisation, @jobTitle, @companyId)`,
  ).run({
    id,
    role: input.role,
    fullName: input.fullName,
    email: input.email,
    passwordHash: input.passwordHash,
    phone: input.phone,
    location: input.location,
    headline: input.headline,
    discipline: input.discipline,
    interests: JSON.stringify(input.interests),
    organisation: input.organisation ?? null,
    jobTitle: input.jobTitle ?? null,
    companyId: input.companyId ?? null,
  })
  return getFullProfile(id)!
}

export function incrementProfileViews(id: string) {
  db.prepare('UPDATE profiles SET profile_views = profile_views + 1 WHERE id = ?').run(id)
}

export function updateProfileFields(id: string, patch: Record<string, unknown>) {
  const columnMap: Record<string, string> = {
    fullName: 'full_name',
    phone: 'phone',
    location: 'location',
    headline: 'headline',
    discipline: 'discipline',
    bio: 'bio',
    avatarUrl: 'avatar_url',
    verified: 'verified',
    organisation: 'organisation',
    jobTitle: 'job_title',
  }
  const arrayColumnMap: Record<string, string> = {
    interests: 'interests',
    skills: 'skills',
  }

  const sets: string[] = []
  const params: Record<string, unknown> = { id }

  for (const [key, value] of Object.entries(patch)) {
    if (columnMap[key]) {
      const column = columnMap[key]
      sets.push(`${column} = @${column}`)
      params[column] = typeof value === 'boolean' ? (value ? 1 : 0) : value
    } else if (arrayColumnMap[key]) {
      const column = arrayColumnMap[key]
      sets.push(`${column} = @${column}`)
      params[column] = JSON.stringify(value)
    }
  }

  if (sets.length === 0) return getFullProfile(id)
  db.prepare(`UPDATE profiles SET ${sets.join(', ')} WHERE id = @id`).run(params)
  return getFullProfile(id)
}

export function setSkills(profileId: string, skills: string[]) {
  db.prepare('UPDATE profiles SET skills = ? WHERE id = ?').run(JSON.stringify(skills), profileId)
  return getFullProfile(profileId)
}

export function addPinnedWork(profileId: string, input: { title: string; type: string; description: string; mediaUrl: string; mediaKind: string }) {
  const id = newId('pw')
  db.prepare('INSERT INTO portfolio_items (id, profile_id, title, type, description, media_url, media_kind) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id,
    profileId,
    input.title,
    input.type,
    input.description,
    input.mediaUrl,
    input.mediaKind,
  )
  return getFullProfile(profileId)
}

export function updatePinnedWork(profileId: string, itemId: string, patch: Partial<{ title: string; type: string; description: string; mediaUrl: string; mediaKind: string }>) {
  const columnMap: Record<string, string> = { title: 'title', type: 'type', description: 'description', mediaUrl: 'media_url', mediaKind: 'media_kind' }
  const sets: string[] = []
  const params: Record<string, unknown> = { id: itemId, profileId }
  for (const [key, value] of Object.entries(patch)) {
    if (columnMap[key]) {
      sets.push(`${columnMap[key]} = @${columnMap[key]}`)
      params[columnMap[key]] = value
    }
  }
  if (sets.length > 0) {
    db.prepare(`UPDATE portfolio_items SET ${sets.join(', ')} WHERE id = @id AND profile_id = @profileId`).run(params)
  }
  return getFullProfile(profileId)
}

export function deletePinnedWork(profileId: string, itemId: string) {
  db.prepare('DELETE FROM portfolio_items WHERE id = ? AND profile_id = ?').run(itemId, profileId)
  return getFullProfile(profileId)
}

export function addExperience(profileId: string, input: { role: string; production: string; startDate: string; endDate: string; experienceType: string }) {
  const id = newId('exp')
  db.prepare('INSERT INTO experience (id, profile_id, role, production, start_date, end_date, experience_type) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id,
    profileId,
    input.role,
    input.production,
    input.startDate,
    input.endDate,
    input.experienceType,
  )
  return getFullProfile(profileId)
}

export function updateExperience(profileId: string, itemId: string, patch: Partial<{ role: string; production: string; startDate: string; endDate: string; experienceType: string }>) {
  const columnMap: Record<string, string> = { role: 'role', production: 'production', startDate: 'start_date', endDate: 'end_date', experienceType: 'experience_type' }
  const sets: string[] = []
  const params: Record<string, unknown> = { id: itemId, profileId }
  for (const [key, value] of Object.entries(patch)) {
    if (columnMap[key]) {
      sets.push(`${columnMap[key]} = @${columnMap[key]}`)
      params[columnMap[key]] = value
    }
  }
  if (sets.length > 0) {
    db.prepare(`UPDATE experience SET ${sets.join(', ')} WHERE id = @id AND profile_id = @profileId`).run(params)
  }
  return getFullProfile(profileId)
}

export function deleteExperience(profileId: string, itemId: string) {
  db.prepare('DELETE FROM experience WHERE id = ? AND profile_id = ?').run(itemId, profileId)
  return getFullProfile(profileId)
}

export function addEducation(profileId: string, input: { institution: string; qualification: string; yearsAttended: string }) {
  const id = newId('edu')
  db.prepare('INSERT INTO education (id, profile_id, institution, qualification, years_attended) VALUES (?, ?, ?, ?, ?)').run(id, profileId, input.institution, input.qualification, input.yearsAttended)
  return getFullProfile(profileId)
}

export function updateEducation(profileId: string, itemId: string, patch: Partial<{ institution: string; qualification: string; yearsAttended: string }>) {
  const columnMap: Record<string, string> = { institution: 'institution', qualification: 'qualification', yearsAttended: 'years_attended' }
  const sets: string[] = []
  const params: Record<string, unknown> = { id: itemId, profileId }
  for (const [key, value] of Object.entries(patch)) {
    if (columnMap[key]) {
      sets.push(`${columnMap[key]} = @${columnMap[key]}`)
      params[columnMap[key]] = value
    }
  }
  if (sets.length > 0) {
    db.prepare(`UPDATE education SET ${sets.join(', ')} WHERE id = @id AND profile_id = @profileId`).run(params)
  }
  return getFullProfile(profileId)
}

export function deleteEducation(profileId: string, itemId: string) {
  db.prepare('DELETE FROM education WHERE id = ? AND profile_id = ?').run(itemId, profileId)
  return getFullProfile(profileId)
}

export function addCredential(profileId: string, input: { title: string; issuer: string; year: string }) {
  const id = newId('cred')
  db.prepare('INSERT INTO credentials (id, profile_id, title, issuer, year) VALUES (?, ?, ?, ?, ?)').run(id, profileId, input.title, input.issuer, input.year)
  return getFullProfile(profileId)
}

export function updateCredential(profileId: string, itemId: string, patch: Partial<{ title: string; issuer: string; year: string }>) {
  const sets: string[] = []
  const params: Record<string, unknown> = { id: itemId, profileId }
  for (const [key, value] of Object.entries(patch)) {
    if (['title', 'issuer', 'year'].includes(key)) {
      sets.push(`${key} = @${key}`)
      params[key] = value
    }
  }
  if (sets.length > 0) {
    db.prepare(`UPDATE credentials SET ${sets.join(', ')} WHERE id = @id AND profile_id = @profileId`).run(params)
  }
  return getFullProfile(profileId)
}

export function deleteCredential(profileId: string, itemId: string) {
  db.prepare('DELETE FROM credentials WHERE id = ? AND profile_id = ?').run(itemId, profileId)
  return getFullProfile(profileId)
}

export function addActivityPost(profileId: string, content: string) {
  const id = newId('post')
  db.prepare('INSERT INTO activity_posts (id, author_id, content) VALUES (?, ?, ?)').run(id, profileId, content)
  return getFullProfile(profileId)
}

export function updateActivityPost(profileId: string, postId: string, content: string) {
  db.prepare('UPDATE activity_posts SET content = ? WHERE id = ? AND author_id = ?').run(content, postId, profileId)
  return getFullProfile(profileId)
}

export function deleteActivityPost(profileId: string, postId: string) {
  db.prepare('DELETE FROM activity_posts WHERE id = ? AND author_id = ?').run(postId, profileId)
  return getFullProfile(profileId)
}
