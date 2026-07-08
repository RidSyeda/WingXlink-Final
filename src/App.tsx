import { Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { AppLayout } from '@/components/layout/AppLayout'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { Logo } from '@/components/layout/Logo'
import { usePublicDataReady } from '@/hooks/useBootReady'

import { Landing } from '@/pages/Landing'
import { LoginPage } from '@/pages/auth/LoginPage'
import { AuthPage } from '@/pages/auth/AuthPage'
import { Explore } from '@/pages/explore/Explore'
import { JobDetails } from '@/pages/jobs/JobDetails'
import { ProjectDetails } from '@/pages/projects/ProjectDetails'
import { PitchedProjectDetails } from '@/pages/projects/PitchedProjectDetails'
import { Profile } from '@/pages/profile/Profile'
import { Home } from '@/pages/home/Home'
import { ApplicationTracker } from '@/pages/tracker/ApplicationTracker'
import { PitchedProjectTracker } from '@/pages/tracker/PitchedProjectTracker'
import { Dashboard } from '@/pages/hiring/Dashboard'
import { PostJob } from '@/pages/hiring/PostJob'
import { EditJob } from '@/pages/hiring/EditJob'
import { PostProject } from '@/pages/hiring/PostProject'
import { CastingReview } from '@/pages/hiring/CastingReview'
import { TalentPipeline } from '@/pages/hiring/TalentPipeline'
import { AuditionRecording } from '@/pages/audition/AuditionRecording'
import { Network } from '@/pages/network/Network'
import { Messages } from '@/pages/messages/Messages'
import { Notifications } from '@/pages/notifications/Notifications'
import { Verification } from '@/pages/verification/Verification'
import { HowItWorks } from '@/pages/misc/HowItWorks'
import { Pricing } from '@/pages/misc/Pricing'
import { NotFound } from '@/pages/misc/NotFound'

function SplashScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <Logo />
        <div className="h-1 w-32 overflow-hidden rounded-full bg-midnight/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-luster" />
        </div>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { authLoading } = useAuth()
  const dataReady = usePublicDataReady()

  if (authLoading || !dataReady) return <SplashScreen />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Landing />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="join/talent" element={<AuthPage role="talent" />} />
        <Route path="join/hiring-manager" element={<AuthPage role="hiring-manager" />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="pricing" element={<Pricing />} />

        <Route path="jobs" element={<Explore />} />
        <Route path="jobs/:jobId" element={<JobDetails />} />
        <Route path="projects/:projectId" element={<ProjectDetails />} />
        <Route path="pitched-projects/mine" element={<RequireAuth role="talent"><PitchedProjectTracker /></RequireAuth>} />
        <Route path="pitched-projects/:pitchId" element={<PitchedProjectDetails />} />
        <Route path="profile/:profileId" element={<Profile />} />
        <Route path="network" element={<Network />} />

        <Route path="home" element={<RequireAuth><Home /></RequireAuth>} />
        <Route path="applications" element={<RequireAuth role="talent"><ApplicationTracker /></RequireAuth>} />
        <Route path="audition/:jobId" element={<AuditionRecording />} />

        <Route path="messages" element={<RequireAuth><Messages /></RequireAuth>} />
        <Route path="notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
        <Route path="verification" element={<Verification />} />

        <Route path="post-a-role" element={<PostJob />} />
        <Route path="post-a-project" element={<PostProject />} />
        <Route path="hiring/dashboard" element={<Dashboard />} />
        <Route path="hiring/jobs/:jobId/edit" element={<EditJob />} />
        <Route path="hiring/review" element={<CastingReview />} />
        <Route path="hiring/pipeline" element={<TalentPipeline />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
