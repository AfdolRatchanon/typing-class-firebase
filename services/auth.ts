import { auth, db } from './firebase';
import firebase from 'firebase/compat/app';
import { User } from '../types';

export const AuthService = {
  // Helper to ensure Firestore doc exists for the Auth user
  syncUser: async (firebaseUser: firebase.User): Promise<User> => {
      const userRef = db.collection('users').doc(firebaseUser.uid);
      const userSnap = await userRef.get();

      let appUser: User;

      if (userSnap.exists) {
        const data = userSnap.data() as User;
        // Update profile if Google info changed (sync photo/email)
        if (data.photoURL !== firebaseUser.photoURL || data.email !== firebaseUser.email) {
            await userRef.set({ 
                ...data, 
                photoURL: firebaseUser.photoURL || '',
                email: firebaseUser.email || '' 
            }, { merge: true });
        }
        appUser = { ...data, photoURL: firebaseUser.photoURL || data.photoURL };
      } else {
        // Create new user doc in Firestore if it doesn't exist
        appUser = {
          id: firebaseUser.uid,
          username: firebaseUser.email?.split('@')[0] || 'user',
          name: firebaseUser.displayName || 'User',
          email: firebaseUser.email || '',
          role: 'student', 
          photoURL: firebaseUser.photoURL || ''
        };
        await userRef.set(appUser);
      }
      return appUser;
  },

  signInWithGoogle: async (): Promise<void> => {
    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      await auth.signInWithPopup(provider);
      // We don't need to return anything here.
      // The onAuthStateChanged listener in App.tsx will detect the login 
      // and call syncUser automatically.
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  },

  logout: async () => {
    await auth.signOut();
  }
};