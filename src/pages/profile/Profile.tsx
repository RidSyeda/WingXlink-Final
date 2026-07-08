import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { ProfileHeader } from './ProfileHeader'
import { AboutSection } from './sections/AboutSection'
import { PinnedWorkSection } from './sections/PinnedWorkSection'
import { ActivitySection } from './sections/ActivitySection'
import { ExperienceSection } from './sections/ExperienceSection'
import { SkillsSection } from './sections/SkillsSection'
import { EducationSection } from './sections/EducationSection'
import { CredentialsSection } from './sections/CredentialsSection'
import {
  addActivityPost,
  addCredential,
  addEducation,
  addExperience,
  addPinnedWork,
  removeActivityPost,
  removeCredential,
  removeEducation,
  removeExperience,
  removePinnedWork,
  setSkills,
  updateActivityPost,
  updateCredential,
  updateEducation,
  updateExperience,
  updatePinnedWork,
  updateProfileFields,
  viewProfile,
} from '@/store/profilesStore'

const anchors = [
  { id: 'about', label: 'About' },
  { id: 'pinned-work', label: 'Pinned Work' },
  { id: 'activity', label: 'Activity' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'credentials', label: 'Credentials' },
]

export function Profile() {
  const { profileId } = useParams()
  const { currentUser, allKnownProfiles } = useAuth()
  const profile = allKnownProfiles.find((p) => p.id === profileId)

  useEffect(() => {
    if (profileId && currentUser?.id !== profileId) void viewProfile(profileId)
  }, [profileId, currentUser?.id])

  if (!profile) return <Navigate to="/network" replace />

  const isOwn = currentUser?.id === profile.id

  return (
    <div className="bg-aspire/10">
      <div className="container-page section-y">
        <div className="grid gap-8 lg:grid-cols-[1fr_200px]">
          <div className="space-y-6 lg:order-1">
            <ProfileHeader profile={profile} isOwnProfile={isOwn} viewerId={currentUser?.id} onUpdate={(patch) => updateProfileFields(patch)} />

            <div id="about">
              <AboutSection bio={profile.bio} isOwn={isOwn} onChange={(bio) => updateProfileFields({ bio })} />
            </div>
            <div id="pinned-work">
              <PinnedWorkSection
                items={profile.pinnedWork}
                isOwn={isOwn}
                onAdd={(draft, file) => addPinnedWork(draft, file)}
                onEdit={(id, draft, file) => updatePinnedWork(id, draft, file)}
                onRemove={(id) => removePinnedWork(id)}
              />
            </div>
            <div id="activity">
              <ActivitySection
                posts={profile.activity}
                isOwn={isOwn}
                onAdd={(content) => addActivityPost(content)}
                onEdit={(id, content) => updateActivityPost(id, content)}
                onRemove={(id) => removeActivityPost(id)}
              />
            </div>
            <div id="experience">
              <ExperienceSection
                records={profile.experience}
                isOwn={isOwn}
                onAdd={(draft) => addExperience(draft)}
                onEdit={(id, draft) => updateExperience(id, draft)}
                onRemove={(id) => removeExperience(id)}
              />
            </div>
            <div id="skills">
              <SkillsSection skills={profile.skills} isOwn={isOwn} onChange={(skills) => setSkills(skills)} />
            </div>
            <div id="education">
              <EducationSection
                records={profile.education}
                isOwn={isOwn}
                onAdd={(draft) => addEducation(draft)}
                onEdit={(id, draft) => updateEducation(id, draft)}
                onRemove={(id) => removeEducation(id)}
              />
            </div>
            <div id="credentials">
              <CredentialsSection
                records={profile.credentials}
                isOwn={isOwn}
                onAdd={(draft) => addCredential(draft)}
                onEdit={(id, draft) => updateCredential(id, draft)}
                onRemove={(id) => removeCredential(id)}
              />
            </div>
          </div>

          <nav aria-label="Profile sections" className="hidden h-fit lg:sticky lg:top-24 lg:order-2 lg:block">
            <ul className="space-y-1 border-l border-midnight/10 pl-4 text-sm">
              {anchors.map((a) => (
                <li key={a.id}>
                  <a href={`#${a.id}`} className="block py-1 text-midnight/60 hover:text-luster-dark">
                    {a.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  )
}
