import { GenderOption, SavedPatientProfile } from '../types/clinic';

const PATIENT_PROFILE_KEY = 'sri_sai_patient_profile_v1';

export function loadSavedPatientProfile(): SavedPatientProfile | null {
  try {
    const raw = localStorage.getItem(PATIENT_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedPatientProfile>;
    if (!parsed.fullName && !parsed.mobileNumber && !parsed.age) {
      return null;
    }
    return {
      fullName: parsed.fullName || '',
      mobileNumber: parsed.mobileNumber || '',
      age: parsed.age || '',
      gender: (parsed.gender as GenderOption) || 'Prefer not to say',
      consultationType: parsed.consultationType || '',
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function savePatientProfile(profile: Omit<SavedPatientProfile, 'updatedAt'>): void {
  try {
    const payload: SavedPatientProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(PATIENT_PROFILE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function clearSavedPatientProfile(): void {
  try {
    localStorage.removeItem(PATIENT_PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}
