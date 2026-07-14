'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, firestore } from './config';

export type RoleType = 'admin' | 'user' | 'guest' | null;

export interface AuthUser {
  email: string | null;
  uid: string;
  id: string;
}

interface AuthContextType {
  user: AuthUser | null;
  role: RoleType;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<RoleType>;
  signUp: (email: string, password: string, role: 'admin' | 'user') => Promise<void>;
  logOut: () => Promise<void>;
  setGuestMode: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  loading: true,
  signIn: async () => null,
  signUp: async () => {},
  logOut: async () => {},
  setGuestMode: () => {},
});

function setCookie(name: string, value: string, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for(let i=0;i < ca.length;i++) {
    let c = ca[i];
    while (c.charAt(0)==' ') c = c.substring(1,c.length);
    if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length,c.length);
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<RoleType>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Initial check for Guest cookie
    const guestCookie = getCookie('user-role');
    if (guestCookie === 'guest') {
      setRole('guest');
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        // Fetch user role from Firestore users/{uid}
        const userDocRef = doc(firestore, 'users', firebaseUser.uid);
        try {
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            const userRole = data.role as RoleType;
            setRole(userRole);
            setUser({
              email: firebaseUser.email,
              uid: firebaseUser.uid,
              id: firebaseUser.uid,
            });
            // Update cookie to match retrieved role
            if (userRole) {
              setCookie('user-role', userRole, 7);
            }
          } else {
            // User doesn't have a role document, default to user
            setRole('user');
            setUser({
              email: firebaseUser.email,
              uid: firebaseUser.uid,
              id: firebaseUser.uid,
            });
            setCookie('user-role', 'user', 7);
          }
        } catch (error) {
          console.error("Error fetching user role document:", error);
          setRole('user');
          setUser({
            email: firebaseUser.email,
            uid: firebaseUser.uid,
            id: firebaseUser.uid,
          });
          setCookie('user-role', 'user', 7);
        }
      } else {
        setUser(null);
        // Only reset role if they are not explicitly in Guest mode
        const currentCookie = getCookie('user-role');
        if (currentCookie !== 'guest') {
          setRole(null);
          deleteCookie('user-role');
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<RoleType> => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);
      let userRole: RoleType = 'user';
      if (userDoc.exists()) {
        userRole = userDoc.data().role as RoleType;
      }
      
      setRole(userRole);
      setUser({
        email: firebaseUser.email,
        uid: firebaseUser.uid,
        id: firebaseUser.uid,
      });
      if (userRole) {
        setCookie('user-role', userRole, 7);
      }
      return userRole;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, selectedRole: 'admin' | 'user') => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Create user profile in Firestore
      await setDoc(doc(firestore, 'users', firebaseUser.uid), {
        email,
        role: selectedRole,
        status: 'active',
        createdAt: new Date().toISOString()
      });

      setRole(selectedRole);
      setUser({
        email: firebaseUser.email,
        uid: firebaseUser.uid,
        id: firebaseUser.uid,
      });
      setCookie('user-role', selectedRole, 7);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logOut = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setRole(null);
      deleteCookie('user-role');
      router.push('/get-started');
    } catch (error) {
      console.error("Sign-out failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const setGuestMode = () => {
    setUser(null);
    setRole('guest');
    setCookie('user-role', 'guest', 1);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, signIn, signUp, logOut, setGuestMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

