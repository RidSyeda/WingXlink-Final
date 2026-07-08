import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Discipline, Profile, UserRole } from '@/types'
import { api, ApiError } from '@/lib/api'
import { upsertLocalProfile, useProfilesStore } from '@/store/profilesStore'
import * as applicationsStore from '@/store/applicationsStore'
import * as pipelineStore from '@/store/pipelineStore'
import * as notificationsStore from '@/store/notificationsStore'
import * as messagesStore from '@/store/messagesStore'
import * as networkStore from '@/store/networkStore'

// This context wraps the real backend session (a JWT held per-tab in
// sessionStorage via src/lib/api.ts, not a shared cookie — so each browser
// tab can be logged in as a different user independently). It is the single
// seam the rest of the app reads `currentUser` through, and the single place
// that fans out "load my data" / "clear my data" to every per-user store
// when a session starts or ends.

export interface SignUpData {
  role: UserRole
  fullName: string
  email: string
  password: string
  phone: string
  location: string
  headline: string
  discipline: Discipline
  interests: string[]
  companyId?: string
  companyName?: string
  jobTitle?: string
}

interface AuthResult {
  ok: boolean
  error?: string
  profile?: Profile
}

interface AuthContextValue {
  currentUser: Profile | null
  isAuthenticated: boolean
  authLoading: boolean
  allKnownProfiles: Profile[]
  login: (email: string, password: string) => Promise<AuthResult>
  signUp: (data: SignUpData) => Promise<AuthResult>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function authErrorMessage(err: unknown) {
  return err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const allKnownProfiles = useProfilesStore()
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const me = (await api.get('/api/auth/me')) as Profile
        if (cancelled) return
        upsertLocalProfile(me)
        setCurrentUserId(me.id)
      } catch {
        if (!cancelled) setCurrentUserId(null)
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const currentUser = useMemo(
    () => allKnownProfiles.find((p) => p.id === currentUserId) ?? null,
    [allKnownProfiles, currentUserId],
  )

  useEffect(() => {
    if (currentUser) {
      void applicationsStore.loadMine(currentUser.role)
      void notificationsStore.loadMine()
      void messagesStore.loadConversations()
      void networkStore.loadFollowing()
      if (currentUser.role === 'hiring-manager') {
        void pipelineStore.loadMine()
        void pipelineStore.loadTalentPool()
      }
    } else {
      applicationsStore.clear()
      pipelineStore.clear()
      notificationsStore.clear()
      messagesStore.clear()
      networkStore.clear()
    }
  }, [currentUser])

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const profile = (await api.post('/api/auth/login', { email, password })) as Profile
      upsertLocalProfile(profile)
      setCurrentUserId(profile.id)
      return { ok: true, profile }
    } catch (err) {
      return { ok: false, error: authErrorMessage(err) }
    }
  }, [])

  const signUp = useCallback(async (data: SignUpData): Promise<AuthResult> => {
    try {
      const profile = (await api.post('/api/auth/signup', data)) as Profile
      upsertLocalProfile(profile)
      setCurrentUserId(profile.id)
      return { ok: true, profile }
    } catch (err) {
      return { ok: false, error: authErrorMessage(err) }
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout')
    } catch {
      // proceed with local sign-out regardless of network failure
    }
    api.clearToken()
    setCurrentUserId(null)
  }, [])

  const value: AuthContextValue = {
    currentUser,
    isAuthenticated: currentUser !== null,
    authLoading,
    allKnownProfiles,
    login,
    signUp,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
