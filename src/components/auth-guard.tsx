'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUserManagement } from '@/hooks/use-user-management'

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  redirectTo?: string
}

export function AuthGuard({ 
  children, 
  requireAuth = true, 
  redirectTo = '/dashboard' 
}: AuthGuardProps) {
  const { user, loading } = useUserManagement()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (requireAuth && !user) {
        // User is not authenticated but auth is required
        router.push('/login')
      } else if (!requireAuth && user) {
        // User is authenticated but auth is not required (e.g., login page)
        router.push(redirectTo)
      }
    }
  }, [user, loading, requireAuth, redirectTo, router])

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Show children if auth requirements are met
  if ((requireAuth && user) || (!requireAuth && !user)) {
    return <>{children}</>
  }

  // Don't render anything while redirecting
  return null
} 