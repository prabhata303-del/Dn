import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { User } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';
import type { UserData } from '../types';
import { FirebaseService } from '../services/firebaseService';

interface AuthContextType {
  currentUser: User | null;
  userData: UserData | null;
  loading: boolean;
  fetchUserPincodeAndData: () => Promise<void>;
  authError: string | null;
  setAuthError: (error: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchUserPincodeAndData = useCallback(async () => {
    if (!currentUser) {
      setUserData(null);
      return;
    }
    try {
      const fetchedUserData = await FirebaseService.fetchUserData(currentUser.uid);
      if (fetchedUserData) {
        setUserData(fetchedUserData);
      } else {
        // Fallback if no user data found (shouldn't happen for a logged-in user who registered)
        setUserData({
          uid: currentUser.uid,
          name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Guest',
          mobile: "N/A",
          email: currentUser.email || 'N/A',
          pincode: "N/A",
          address: { state: "N/A", district: "N/A", line: "N/A" },
          createdAt: new Date().toISOString(),
        });
      }
    } catch (e: any) {
      console.error("Failed to fetch user data:", e);
      if (e.message.includes("Delivery Partner")) {
        setAuthError(e.message); // Specific error for DP login
      } else {
        setAuthError("Failed to load user profile. Please try again.");
      }
      setUserData(null);
    }
  }, [currentUser]);

  useEffect(() => {
    const unsubscribe = FirebaseService.onAuthStateChanged(async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchUserPincodeAndData();
      } else {
        setUserData(null);
      }
      setLoading(false);
      setAuthError(null); // Clear any auth errors on state change
    });

    return () => unsubscribe();
  }, [fetchUserPincodeAndData]);

  const value = {
    currentUser,
    userData,
    loading,
    fetchUserPincodeAndData,
    authError,
    setAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
