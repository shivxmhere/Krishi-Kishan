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
  updateMyProfile,
} from '@/services/authService';
import { reverseResolveLocationName } from '@/services/weatherService';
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

  const autoDetectAndSaveLocation = useCallback((profile: FarmerProfile) => {
    if (
      profile.location_source === 'manual' ||
      typeof navigator === 'undefined' ||
      !('geolocation' in navigator)
    ) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resolved = await reverseResolveLocationName(
            pos.coords.latitude,
            pos.coords.longitude
          );
          const parts = resolved.addressParts;
          const updated = await updateMyProfile({
            village: (parts?.village || profile.village || '').trim(),
            district: (parts?.district || profile.district || '').trim(),
            state: (parts?.state || profile.state || '').trim(),
            country: (parts?.country || profile.country || '').trim(),
            postal_code: (parts?.postalCode || profile.postal_code || '').trim(),
            latitude: resolved.latitude,
            longitude: resolved.longitude,
            location_source: 'detected',
          });
          setFarmer((current) =>
            current && current.id === updated.id ? updated : current
          );
        } catch {
          // Silent fallback: manual/button location detection remains available on Profile & Farms
        }
      },
      () => {
        // Permission denied or unavailable; do not interrupt sign-in
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const profile = await loginFarmerAccount(payload);
      setFarmer(profile);
      autoDetectAndSaveLocation(profile);
      return profile;
    },
    [autoDetectAndSaveLocation]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const profile = await registerFarmerAccount(payload);
      setFarmer(profile);
      autoDetectAndSaveLocation(profile);
      return profile;
    },
    [autoDetectAndSaveLocation]
  );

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
