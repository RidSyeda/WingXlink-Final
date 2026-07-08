import { getProfilesSnapshot } from '@/store/profilesStore'

export function getProfileById(id: string) {
  return getProfilesSnapshot().find((p) => p.id === id)
}

export function getAllProfiles() {
  return getProfilesSnapshot()
}
