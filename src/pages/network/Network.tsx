import { useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ProfileCard } from '@/components/cards/ProfileCard'
import { PageHero } from '@/components/layout/PageHero'
import { EmptyState } from '@/components/ui/EmptyState'
import { DISCIPLINES } from '@/lib/constants'
import type { Discipline, UserRole } from '@/types'

export function Network() {
  const { currentUser, allKnownProfiles } = useAuth()
  const [keyword, setKeyword] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('')
  const [disciplineFilter, setDisciplineFilter] = useState<Discipline | ''>('')

  const results = useMemo(() => {
    return allKnownProfiles.filter((p) => {
      if (currentUser && p.id === currentUser.id) return false
      if (keyword && !`${p.fullName} ${p.headline}`.toLowerCase().includes(keyword.toLowerCase())) return false
      if (roleFilter && p.role !== roleFilter) return false
      if (disciplineFilter && p.discipline !== disciplineFilter) return false
      return true
    })
  }, [keyword, roleFilter, disciplineFilter, currentUser, allKnownProfiles])

  return (
    <div>
      <PageHero
        eyebrow="Network"
        title="Discover Creatives"
        description="Build connections, follow professionals, and discover talent and hiring managers across the creative industry."
      />

      <div className="bg-aspire/10">
      <div className="container-page pb-16 pt-10 sm:pb-20">
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="flex items-center gap-2 rounded-xl border border-midnight/10 bg-white px-3.5 py-2.5 focus-within:border-luster focus-within:ring-2 focus-within:ring-luster/20">
            <Search size={16} className="text-midnight/40" />
            <label htmlFor="network-search" className="sr-only">
              Search by name or headline
            </label>
            <input
              id="network-search"
              className="w-full border-none bg-transparent p-0 text-sm focus:outline-none focus:ring-0"
              placeholder="Search by name or headline"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <select className="input-base bg-white" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as UserRole | '')} aria-label="Filter by role">
            <option value="">All roles</option>
            <option value="talent">Talent</option>
            <option value="hiring-manager">Hiring Managers</option>
          </select>
          <select className="input-base bg-white" value={disciplineFilter} onChange={(e) => setDisciplineFilter(e.target.value as Discipline | '')} aria-label="Filter by discipline">
            <option value="">All disciplines</option>
            {DISCIPLINES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-8">
          {results.length === 0 ? (
            <EmptyState icon={Users} title="No creatives match your search" />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {results.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}
