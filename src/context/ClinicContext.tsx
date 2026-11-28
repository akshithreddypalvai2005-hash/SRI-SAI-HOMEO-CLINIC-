import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { DEFAULT_CLINIC_SETTINGS } from '../data/defaultClinicData';
import { fetchClinicSettings, saveClinicSettings } from '../lib/clinicService';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { ClinicSettings } from '../types/clinic';

interface ClinicContextValue {
  settings: ClinicSettings;
  loadingSettings: boolean;
  firebaseReady: boolean;
  adminUser: User | null;
  authLoading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (next: ClinicSettings) => Promise<ClinicSettings>;
}

const ClinicContext = createContext<ClinicContextValue | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<ClinicSettings>(DEFAULT_CLINIC_SETTINGS);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);

  const refreshSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const loaded = await fetchClinicSettings();
      setSettings(loaded);
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  const updateSettings = useCallback(async (next: ClinicSettings) => {
    const saved = await saveClinicSettings(next);
    setSettings(saved);
    return saved;
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (user) => {
      setAdminUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <ClinicContext.Provider
      value={{
        settings,
        loadingSettings,
        firebaseReady: isFirebaseConfigured,
        adminUser,
        authLoading,
        refreshSettings,
        updateSettings,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export function useClinic(): ClinicContextValue {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error('useClinic must be used within ClinicProvider');
  }
  return ctx;
}
