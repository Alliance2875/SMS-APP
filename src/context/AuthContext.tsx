"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { addStudent, createProfile, getProfile } from "@/lib/db";
import { isFirebaseConfigured } from "@/lib/env";
import type { Profile, Role } from "@/lib/types";
import { getErrorMessage } from "@/lib/utils";

export interface AppUser {
  uid: string;
  email: string;
}

interface AuthContextValue {
  user: AppUser | null;
  profile: Profile | null;
  loading: boolean;
  demoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
  }) => Promise<void>;
  demoSignIn: (role: Role) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(auth));

  const demoMode = !isFirebaseConfigured;

  const loadProfile = useCallback(async (uid: string) => {
    try {
      const result = await getProfile(uid);
      setProfile(result);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          setUser({ uid: firebaseUser.uid, email: firebaseUser.email ?? "" });
          void loadProfile(firebaseUser.uid);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [loadProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!auth) {
        throw new Error("Firebase is not configured. Use a demo sign-in instead.");
      }
      const credential = await signInWithEmailAndPassword(auth, email, password);
      setUser({ uid: credential.user.uid, email: credential.user.email ?? "" });
      await loadProfile(credential.user.uid);
    },
    [loadProfile]
  );

  const signUp = useCallback(
    async ({ fullName, email, password, role }: {
      fullName: string;
      email: string;
      password: string;
      role: Role;
    }) => {
      if (!auth) {
        throw new Error("Firebase is not configured. Use a demo sign-in instead.");
      }
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const profileUid = credential.user.uid;

      if (fullName) {
        try {
          await firebaseUpdateProfile(credential.user, { displayName: fullName });
        } catch {
          // non-critical, profile name still stored in Supabase
        }
      }

      let studentId: string | undefined;
      if (role === "student") {
        try {
          const student = await addStudent({
            fullName,
            email,
            grade: "",
            section: "",
            phone: "",
          });
          studentId = student.id;
        } catch (error) {
          throw new Error(`Student record could not be created: ${getErrorMessage(error)}`);
        }
      }

      const newProfile: Profile = {
        uid: profileUid,
        email,
        fullName,
        role,
        studentId,
        createdAt: new Date().toISOString(),
      };
      await createProfile(newProfile);

      setUser({ uid: profileUid, email });
      setProfile(newProfile);
    },
    []
  );

  const demoSignIn = useCallback(
    async (role: Role) => {
      const demoUser: AppUser = {
        uid: `demo-${role}`,
        email: role === "teacher" ? "teacher@demo.com" : "student@demo.com",
      };
      setUser(demoUser);
      await loadProfile(demoUser.uid);
    },
    [loadProfile]
  );

  const signOut = useCallback(async () => {
    if (auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user.uid);
    }
  }, [user, loadProfile]);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      demoMode,
      signIn,
      signUp,
      demoSignIn,
      signOut,
      refreshProfile,
    }),
    [user, profile, loading, demoMode, signIn, signUp, demoSignIn, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
