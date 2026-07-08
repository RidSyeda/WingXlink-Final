// Domain types mirroring WingXLink_Specification.md.
// Kept independent of any data-fetching mechanism so the mock data layer in
// src/data can later be replaced by real API calls without touching consumers.

export type UserRole = 'talent' | 'hiring-manager'

// Widened from a strict literal union to a plain string so discipline fields
// can accept freely-typed values from the Combobox, not just the DISCIPLINES
// suggestion list (src/lib/constants.ts). Existing exact-match filtering
// elsewhere keeps working for anyone who picks a suggested value.
export type Discipline = string

export interface Attachment {
  name: string
  url: string
}

export interface PortfolioItem {
  id: string
  title: string
  type: string
  description: string
  mediaUrl: string
  mediaKind: 'image' | 'video' | 'audio' | 'document'
}

export interface ActivityPost {
  id: string
  authorId: string
  content: string
  imageUrl?: string
  createdAt: string
  likes: number
  comments: number
}

export interface ExperienceRecord {
  id: string
  role: string
  production: string
  startDate: string
  endDate: string | 'Present'
  experienceType: string
}

export interface EducationRecord {
  id: string
  institution: string
  qualification: string
  yearsAttended: string
}

export interface Credential {
  id: string
  title: string
  issuer: string
  year: string
}

export interface ProfileBase {
  id: string
  role: UserRole
  fullName: string
  email: string
  phone: string
  location: string
  headline: string
  discipline: Discipline
  interests: string[]
  avatarUrl: string
  coverColor: string
  verified: boolean
  profileViews: number
  connections: number
  credits: number
  bio: string
  pinnedWork: PortfolioItem[]
  activity: ActivityPost[]
  experience: ExperienceRecord[]
  skills: string[]
  education: EducationRecord[]
  credentials: Credential[]
}

export interface TalentProfileT extends ProfileBase {
  role: 'talent'
}

export interface HiringManagerProfileT extends ProfileBase {
  role: 'hiring-manager'
  organisation: string
  jobTitle: string
  companyId: string
}

export type Profile = TalentProfileT | HiringManagerProfileT

export interface Company {
  id: string
  name: string
}

export type ApplicationType = 'audition' | 'portfolio' | 'standard'

export interface Job {
  id: string
  title: string
  productionType: string
  roleDescription: string
  requirements: string[]
  disciplineRequirements: Discipline[]
  applicationType: ApplicationType
  auditionSkills?: string[]
  auditionRequirements?: string
  openingDate: string
  deadline: string
  projectId?: string
  hiringManagerId: string
  companyId: string
  location: string
  remote: boolean
  compensation: string
  status: 'open' | 'closed'
  createdAt: string
}

export interface Project {
  id: string
  title: string
  description: string
  fundingRequest?: string
  attachments: Attachment[]
  creatorId: string
  startDate: string
  endDate: string
  jobIds: string[]
  allocateCapitalEnabled: boolean
  coverColor: string
}

export interface PitchedProject {
  id: string
  title: string
  description: string
  fundingRequest: string
  attachment?: Attachment
  creatorId: string
  createdAt: string
  interestedCount: number
  fundedAmount: number
  category: string
}

export type ApplicationStatus =
  | 'Applied'
  | 'Reviewing'
  | 'Shortlisted'
  | 'Call back'
  | 'Hired'
  | 'Rejected'

export interface Application {
  id: string
  jobId: string
  talentId: string
  status: ApplicationStatus
  appliedAt: string
  withdrawn: boolean
  coverNote?: string
  attachment?: Attachment
}

export type PipelineStage = 'Shortlisted' | 'Callback' | 'Offer' | 'Hired' | 'Rejected'

export interface PipelineCandidate {
  id: string
  applicationId: string
  talentId: string
  jobId: string
  stage: PipelineStage
  reachedCallback: boolean
  updatedAt: string
}

export type ReviewAction = 'reject' | 'accept' | 'maybe' | 'fast-track'

export type NotificationType =
  | 'application-status'
  | 'pipeline-update'
  | 'message'
  | 'connection'
  | 'funding'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  createdAt: string
  relatedId?: string
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string
  sentAt: string
  read: boolean
}

export interface Conversation {
  id: string
  participantIds: [string, string]
  lastMessagePreview: string
  lastMessageAt: string
}

export type ConnectionStatus = 'none' | 'following' | 'mutual'

export interface NetworkConnection {
  userId: string
  connectedUserId: string
  status: ConnectionStatus
}
