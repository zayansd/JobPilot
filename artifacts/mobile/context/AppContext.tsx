import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "../src/lib/firebase";

interface UserProfile {
  name: string;
  email: string;
  title?: string;
  careerField?: string;
  skills: string[];
  experience?: number;
}

interface AppContextType {
  user: User | null;
  isOnboarded: boolean;
  setIsOnboarded: (v: boolean) => void;
  profile: UserProfile | null;
  setProfile: (p: UserProfile) => void;
  isLoading: boolean;
  signIn: (user: User) => void;
  signOut: () => void;
}

const AppContext = createContext<AppContextType>({
  user: null,
  isOnboarded: false,
  setIsOnboarded: () => {},
  profile: null,
  setProfile: () => {},
  isLoading: true,
  signIn: () => {},
  signOut: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isOnboarded, setIsOnboardedState] = useState(false);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Load user-specific data
        const onboarded = await AsyncStorage.getItem(`jobpilot_onboarded_${firebaseUser.uid}`);
        const profileData = await AsyncStorage.getItem(`jobpilot_profile_${firebaseUser.uid}`);
        if (onboarded === "true") setIsOnboardedState(true);
        if (profileData) setProfileState(JSON.parse(profileData));
      } else {
        setUser(null);
        setIsOnboardedState(false);
        setProfileState(null);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const setIsOnboarded = async (v: boolean) => {
    if (!user) return;
    setIsOnboardedState(v);
    await AsyncStorage.setItem(`jobpilot_onboarded_${user.uid}`, v ? "true" : "false");
  };

  const setProfile = async (p: UserProfile) => {
    if (!user) return;
    setProfileState(p);
    await AsyncStorage.setItem(`jobpilot_profile_${user.uid}`, JSON.stringify(p));
  };

  const signOut = () => {
    setUser(null);
    setIsOnboardedState(false);
    setProfileState(null);
  };

  return (
    <AppContext.Provider value={{ user, isOnboarded, setIsOnboarded, profile, setProfile, isLoading, signIn, signOut }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
