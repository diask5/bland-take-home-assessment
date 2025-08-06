'use client'

import { collection, query, orderBy, limit } from 'firebase/firestore'
import { useCollection, db } from '@/modules/firebase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

export function UsersList() {
  // Query users collection, ordered by creation date, limited to 10
  const [users, usersLoading, usersError] = useCollection(
    query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(10)
    )
  )

  if (usersLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse flex items-center space-x-4">
                <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (usersError) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-500">Error loading users: {usersError.message}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Users ({users?.docs.length || 0})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {users?.docs.map((doc) => {
            const userData = doc.data()
            return (
              <div key={doc.id} className="flex items-center space-x-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={userData.photoURL} alt={userData.displayName} />
                  <AvatarFallback>
                    {userData.displayName?.charAt(0) || userData.email?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{userData.displayName || 'User'}</p>
                  <p className="text-sm text-muted-foreground">{userData.email}</p>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <Badge variant="secondary" className="text-xs">
                    {userData.provider}
                  </Badge>
                  <p className="text-xs text-muted-foreground">
                    {userData.createdAt?.toDate?.()?.toLocaleDateString() || 'Recently'}
                  </p>
                </div>
              </div>
            )
          })}
          {users?.docs.length === 0 && (
            <p className="text-center text-muted-foreground">No users found</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
} 