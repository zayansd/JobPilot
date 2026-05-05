import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from 'firebase/auth';

interface UserProfile {
  name: string;
  email: string;
  title?: string;
  careerField?: string;
  skills: string[];
  experience?: number;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isOnboarded: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile) => void;
  setIsOnboarded: (onboarded: boolean) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      isOnboarded: false,
      isLoading: true,
      setUser: (user) => set({ user, isLoading: false }),
      setProfile: (profile) => set({ profile }),
      setIsOnboarded: (isOnboarded) => set({ isOnboarded }),
      signOut: () => set({ user: null, profile: null, isOnboarded: false }),
    }),
    {
      name: 'jobpilot-auth',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        isOnboarded: state.isOnboarded,
      }),
    }
  )
);