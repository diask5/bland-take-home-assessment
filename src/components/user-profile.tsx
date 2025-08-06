'use client'

import { useUserManagement } from '@/hooks/use-user-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export function UserProfile() {
  const { user, userData, loading, userDataError } = useUserManagement()

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse flex items-center space-x-4">
            <div className="rounded-full bg-gray-200 h-12 w-12"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return null
  }

  if (userDataError) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-500">Error loading user data</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Profile</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center space-x-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
          <AvatarFallback>
            {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold">{user.displayName || 'User'}</h3>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          {userData && (
            <p className="text-xs text-muted-foreground">
              Member since: {userData.createdAt?.toDate?.()?.toLocaleDateString() || 'Recently'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
} 