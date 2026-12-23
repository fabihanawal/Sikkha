import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { MemberRole } from '../types';
import { getMembers } from '../lib/data-service';

export const BOOTSTRAPPED_SUPER_ADMIN = 'tayebkjl@gmail.com';

interface AuthContextType {
  user: User | null;
  demoUser: { email: string; name: string } | null;
  loading: boolean;
  isPlatformAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string) => Promise<void>;
  loginAsDemoRole: (role: MemberRole | 'super_admin', email?: string) => void;
  signOut: () => Promise<void>;
  getUserRoleForInstitution: (institutionId: string) => Promise<MemberRole | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [demoUser, setDemoUser] = useState<{ email: string; name: string } | null>(() => {
    if (isFirebaseConfigured) return null;
    try {
      const stored = localStorage.getItem('shikkha_demo_user');
      return stored ? JSON.parse(stored) : { email: BOOTSTRAPPED_SUPER_ADMIN, name: 'Super Admin' };
    } catch {
      return { email: BOOTSTRAPPED_SUPER_ADMIN, name: 'Super Admin' };
    }
  });
  const [isPlatformAdmin, setIsPlatformAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        setUser(firebaseUser);
        if (firebaseUser?.email) {
          const emailLower = firebaseUser.email.toLowerCase();
          if (emailLower === BOOTSTRAPPED_SUPER_ADMIN) {
            setIsPlatformAdmin(true);
          } else if (db) {
            try {
              const adminSnap = await getDoc(doc(db, 'platform_admins', emailLower));
              setIsPlatformAdmin(adminSnap.exists());
            } catch {
              setIsPlatformAdmin(false);
            }
          } else {
            setIsPlatformAdmin(false);
          }
        } else {
          setIsPlatformAdmin(false);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      const emailLower = (demoUser?.email || '').toLowerCase();
      setIsPlatformAdmin(emailLower === BOOTSTRAPPED_SUPER_ADMIN);
      setLoading(false);
    }
  }, [demoUser?.email]);

  const activeEmail = isFirebaseConfigured ? (user?.email || '') : (demoUser?.email || '');

  const signInWithGoogle = async () => {
    if (isFirebaseConfigured && auth) {
      await signInWithPopup(auth, googleProvider);
    } else {
      const simulated = { email: BOOTSTRAPPED_SUPER_ADMIN, name: 'Google User (Demo)' };
      setDemoUser(simulated);
      localStorage.setItem('shikkha_demo_user', JSON.stringify(simulated));
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, pass);
    } else {
      const simulated = { email, name: email.split('@')[0] };
      setDemoUser(simulated);
      localStorage.setItem('shikkha_demo_user', JSON.stringify(simulated));
    }
  };

  const signUpWithEmail = async (email: string, pass: string) => {
    if (isFirebaseConfigured && auth) {
      await createUserWithEmailAndPassword(auth, email, pass);
    } else {
      const simulated = { email, name: email.split('@')[0] };
      setDemoUser(simulated);
      localStorage.setItem('shikkha_demo_user', JSON.stringify(simulated));
    }
  };

  const loginAsDemoRole = (role: MemberRole | 'super_admin', email?: string) => {
    if (isFirebaseConfigured) return;
    const chosenEmail = email || (role === 'super_admin'
      ? BOOTSTRAPPED_SUPER_ADMIN
      : `${role}@namunahighschool.edu.bd`);

    const simulated = {
      email: chosenEmail,
      name: `${role.toUpperCase()} (Demo)`
    };
    setDemoUser(simulated);
    localStorage.setItem('shikkha_demo_user', JSON.stringify(simulated));
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await fbSignOut(auth);
    }
    setDemoUser(null);
    setIsPlatformAdmin(false);
    localStorage.removeItem('shikkha_demo_user');
  };

  const getUserRoleForInstitution = async (institutionId: string): Promise<MemberRole | null> => {
    if (!activeEmail) return null;
    if (isPlatformAdmin) return 'principal';

    try {
      const members = await getMembers(institutionId);
      const member = members.find(m => m.email.toLowerCase() === activeEmail.toLowerCase() && m.active);
      return member ? member.role : null;
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        demoUser,
        loading,
        isPlatformAdmin,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        loginAsDemoRole,
        signOut,
        getUserRoleForInstitution
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
