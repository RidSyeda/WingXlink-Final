import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '@/context/AuthContext'
import type { UserRole } from '@/types'

interface RequireAuthProps {
  children: ReactNode
  role?: UserRole
}

export function RequireAuth({ children, role }: RequireAuthProps) {
  const { currentUser } = useAuth()
  const location = useLocation()

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (role && currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'talent' ? '/home' : '/hiring/dashboard'} replace />
  }

  return <>{children}</>
}
