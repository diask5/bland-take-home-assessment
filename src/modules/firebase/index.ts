export { auth, db } from './config'
export { useAuthState, useSignInWithGoogle, useCreateUserWithEmailAndPassword } from 'react-firebase-hooks/auth';
export * from './user-management';
export * from 'react-firebase-hooks/firestore'
export { getFirestore } from 'firebase/firestore'
