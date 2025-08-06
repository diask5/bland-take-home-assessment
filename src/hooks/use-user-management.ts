'use client'

import { useEffect, useState } from 'react'
import { User } from 'firebase/auth'
import { doc } from 'firebase/firestore'
import { useAuthState, auth, db, useDocument } from '@/modules/firebase'
import { 
  createUserDocument, 
  updateUserLastLogin, 
  userDocumentExists,
  UserData 
} from '@/modules/firebase'

export function useUserManagement() {
  const [user, authLoading] = useAuthState(auth)
  const [isCreatingUser, setIsCreatingUser] = useState(false)

  const [userData, userDataLoading, userDataError] = useDocument(
    user ? doc(db, 'users', user.uid) : null
  )

  useEffect(() => {
    const handleUserAuthChange = async (currentUser: User | null) => {
      if (!currentUser) {
        return
      }

      try {
        const exists = await userDocumentExists(currentUser.uid)
        
        if (!exists) {
          setIsCreatingUser(true)
          await createUserDocument(currentUser, 'google')
          console.log('New user document created')
        } else {
          await updateUserLastLogin(currentUser.uid)
          console.log('User last login updated')
        }
        
      } catch (error) {
        console.error('Error handling user auth change:', error)
      } finally {
        setIsCreatingUser(false)
      }
    }

    if (!authLoading && user) {
      handleUserAuthChange(user)
    }
  }, [user, authLoading])

  return {
    user,
    loading: authLoading || userDataLoading || isCreatingUser,
    userData: userData?.data() as UserData | undefined,
    userDataError,
    isCreatingUser
  }
} 