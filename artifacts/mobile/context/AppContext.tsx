import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface UserProfile {
  name: string;
  email: string;
  title?: string;
  careerField?: string;
  skills: string[];
  experience?: number;
}

interface AppContextType {
  isOnboarded: boolean;
  setIsOnboarded: (v: boolean) => void;
  profile: UserProfile | null;
  setProfile: (p: UserProfile) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType>({
  isOnboarded: false,
  setIsOnboarded: () => {},
  profile: null,
  setProfile: () => {},
  isLoading: true,
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [isOnboarded, setIsOnboardedState] = useState(false);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const onboarded = await AsyncStorage.getItem("jobpilot_onboarded");
      const profileData = await AsyncStorage.getItem("jobpilot_profile");
      if (onboarded === "true") setIsOnboardedState(true);
      if (profileData) setProfileState(JSON.parse(profileData));
      setIsLoading(false);
    })();
  }, []);

  const setIsOnboarded = async (v: boolean) => {
    setIsOnboardedState(v);
    await AsyncStorage.setItem("jobpilot_onboarded", v ? "true" : "false");
  };

  const setProfile = async (p: UserProfile) => {
    setProfileState(p);
    await AsyncStorage.setItem("jobpilot_profile", JSON.stringify(p));
  };

  return (
    <AppContext.Provider value={{ isOnboarded, setIsOnboarded, profile, setProfile, isLoading }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
