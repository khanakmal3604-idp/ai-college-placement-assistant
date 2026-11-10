import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser } from '../types';
import { clearActiveWorkflowData } from '../utils/workflowStorage';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  setIsDemoMode: (active: boolean) => void;
  signInWithGoogle: (details?: { name?: string; email?: string; avatar?: string }) => Promise<void>;
  signOut: () => void;
  updateUserProfile: (updates: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'ai_placement_assistant_auth_user';
const DEMO_MODE_KEY = 'ai_placement_assistant_demo_mode';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load user from localStorage:', e);
    }
    return null;
  });

  const [isDemoMode, setIsDemoModeState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(DEMO_MODE_KEY);
      return saved === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to save user session:', e);
    }
  }, [user]);

  const setIsDemoMode = (active: boolean) => {
    setIsDemoModeState(active);
    try {
      localStorage.setItem(DEMO_MODE_KEY, String(active));
    } catch (e) {
      console.error('Failed to save demo mode state:', e);
    }
  };

  const signInWithGoogle = async (details?: { name?: string; email?: string; avatar?: string }) => {
    // Generate authenticated Google user session
    const defaultName = details?.name?.trim() || 'Student Candidate';
    const defaultEmail = details?.email?.trim() || 'student@university.edu';
    
    // Construct initials or dicebear style clean avatar if not provided
    const avatarUrl = details?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(defaultName)}&backgroundColor=4f46e5,6366f1,818cf8`;

    const authenticatedUser: AuthUser = {
      id: 'g_' + Math.random().toString(36).substring(2, 11),
      name: defaultName,
      email: defaultEmail,
      avatar: avatarUrl,
      provider: 'google',
      createdAt: new Date().toISOString()
    };

    setUser(authenticatedUser);
    // Explicitly reset demo mode on new login unless opted-in later
    setIsDemoMode(false);
  };

  const signOut = () => {
    if (user?.id) {
      clearActiveWorkflowData(user.id);
    }
    setUser(null);
    setIsDemoMode(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(DEMO_MODE_KEY);
    } catch (e) {
      console.error('Failed to clear auth session on sign out:', e);
    }
  };

  const updateUserProfile = (updates: Partial<AuthUser>) => {
    setUser(prev => (prev ? { ...prev, ...updates } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isDemoMode,
        setIsDemoMode,
        signInWithGoogle,
        signOut,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
