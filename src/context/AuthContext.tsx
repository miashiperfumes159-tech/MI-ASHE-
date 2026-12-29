import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  phone: string;
  defaultAddress: string;
  defaultCity: string;
  defaultPostalCode: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileReady: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string;
  isAccountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  saveProfile: (updates: {
    displayName: string;
    phone: string;
    defaultAddress: string;
    defaultCity: string;
    defaultPostalCode: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const clamp = (val: string, max: number) => val.trim().slice(0, max);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAccountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        setProfileReady(false);
        return;
      }

      const verifiedEmail = nextUser.emailVerified && nextUser.email === ADMIN_EMAIL;
      let adminFlag = verifiedEmail;

      // Ensure private user profile document exists in Firestore
      const userPath = `users/${nextUser.uid}`;
      try {
        const userRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          const initialName = clamp(nextUser.displayName || nextUser.email?.split('@')[0] || 'Guest', 120);
          const initialEmail = clamp(nextUser.email || '', 160);
          const initialPhoto = clamp(nextUser.photoURL || '', 500);

          await setDoc(userRef, {
            uid: nextUser.uid,
            displayName: initialName,
            email: initialEmail,
            photoURL: initialPhoto,
            phone: '',
            defaultAddress: '',
            defaultCity: '',
            defaultPostalCode: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          setProfile({
            uid: nextUser.uid,
            displayName: initialName,
            email: initialEmail,
            photoURL: initialPhoto,
            phone: '',
            defaultAddress: '',
            defaultCity: '',
            defaultPostalCode: '',
          });
        } else {
          const data = snap.data();
          setProfile({
            uid: String(data.uid || nextUser.uid),
            displayName: String(data.displayName || nextUser.displayName || ''),
            email: String(data.email || nextUser.email || ''),
            photoURL: String(data.photoURL || nextUser.photoURL || ''),
            phone: String(data.phone || ''),
            defaultAddress: String(data.defaultAddress || ''),
            defaultCity: String(data.defaultCity || ''),
            defaultPostalCode: String(data.defaultPostalCode || ''),
          });
        }

        // Check optional /admins/{uid} doc if not already matched by verified store owner email
        if (!adminFlag) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            if (adminSnap.exists()) adminFlag = true;
          } catch {
            // Non-admins are expected to receive false/denied safely
          }
        }

        setIsAdmin(adminFlag);
        setProfileReady(true);
      } catch (err) {
        setProfileReady(false);
        console.error('Failed to sync profile:', err);
        // Surface structured error context for debugging without trapping anonymous visitors
        try {
          handleFirestoreError(err, OperationType.GET, userPath);
        } catch {
          // Swallow inside auth listener so UI remains interactive
        }
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError('');
    setIsSigningIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in right now.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in cancelled. Please try again when ready.');
      } else if (message.includes('popup-blocked')) {
        setAuthError('Please allow pop-ups in your browser to continue with Google Sign-In.');
      } else {
        setAuthError('Could not complete Google Sign-In. Please try again.');
      }
      return null;
    } finally {
      setIsSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setAccountOpen(false);
  };

  const saveProfile: AuthContextValue['saveProfile'] = async (updates) => {
    if (!user) throw new Error('Please sign in to save your profile.');
    const userRef = doc(db, 'users', user.uid);
    const sanitized = {
      displayName: clamp(updates.displayName || user.displayName || 'Customer', 120),
      phone: clamp(updates.phone, 24),
      defaultAddress: clamp(updates.defaultAddress, 260),
      defaultCity: clamp(updates.defaultCity, 80),
      defaultPostalCode: clamp(updates.defaultPostalCode, 20),
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(userRef, sanitized);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: sanitized.displayName,
              phone: sanitized.phone,
              defaultAddress: sanitized.defaultAddress,
              defaultCity: sanitized.defaultCity,
              defaultPostalCode: sanitized.defaultPostalCode,
            }
          : prev
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        profileReady,
        isAdmin,
        isSigningIn,
        authError,
        isAccountOpen,
        setAccountOpen,
        signInWithGoogle,
        logout,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
