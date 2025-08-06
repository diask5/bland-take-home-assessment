import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from './config';

export interface UserData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: any;
  updatedAt: any;
  lastLoginAt: any;
  provider: string;
}

export async function createUserDocument(user: User, provider: string = 'google'): Promise<void> {
  if (!user.uid) return;

  const userRef = doc(db, 'users', user.uid);
  
  const userData: UserData = {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || undefined,
    photoURL: user.photoURL || undefined,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    provider
  };

  try {
    await setDoc(userRef, userData, { merge: true });
    console.log('User document created/updated successfully');
  } catch (error) {
    console.error('Error creating user document:', error);
    throw error;
  }
}

export async function updateUserLastLogin(uid: string): Promise<void> {
  if (!uid) return;

  const userRef = doc(db, 'users', uid);
  
  try {
    await updateDoc(userRef, {
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating user last login:', error);
    throw error;
  }
}


export async function getUserData(uid: string): Promise<UserData | null> {
  if (!uid) return null;

  const userRef = doc(db, 'users', uid);
  
  try {
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return userSnap.data() as UserData;
    }
    return null;
  } catch (error) {
    console.error('Error getting user data:', error);
    throw error;
  }
}


export async function userDocumentExists(uid: string): Promise<boolean> {
  if (!uid) return false;

  const userRef = doc(db, 'users', uid);
  
  try {
    const userSnap = await getDoc(userRef);
    return userSnap.exists();
  } catch (error) {
    console.error('Error checking user document:', error);
    return false;
  }
}

export async function updateUserProfile(uid: string, updates: Partial<UserData>): Promise<void> {
  if (!uid) return;

  const userRef = doc(db, 'users', uid);
  
  try {
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
} 