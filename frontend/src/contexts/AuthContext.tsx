import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  fetchCurrentSession,
  loginFarmerAccount,
  logoutFarmerAccount,
  registerFarmerAccount,
} from '@/services/authService';
import type {
  FarmerProfile,
  LoginPayload,
  RegisterPayload,
} from '@/types/auth';

interface AuthContextValue {
  farmer: FarmerProfile | null;
  isInitializing: boolean;
  login: (payload: LoginPayload) => Promise<FarmerProfile>;
  register: (payload: RegisterPayload) => Promise<FarmerProfile>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setFarmerProfile: (profile: FarmerProfile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const refreshSession = useCallback(async () => {
    const profile = await fetchCurrentSession();
    setFarmer(profile);
  }, []);

  useEffect(() => {
    let active = true;
    fetchCurrentSession()
      .then((profile) => {
        if (active) setFarmer(profile);
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const profile = await loginFarmerAccount(payload);
    setFarmer(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const profile = await registerFarmerAccount(payload);
    setFarmer(profile);
    return profile;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutFarmerAccount();
    } finally {
      setFarmer(null);
    }
  }, []);

  const setFarmerProfile = useCallback((profile: FarmerProfile) => {
    setFarmer(profile);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        farmer,
        isInitializing,
        login,
        register,
        logout,
        refreshSession,
        setFarmerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
