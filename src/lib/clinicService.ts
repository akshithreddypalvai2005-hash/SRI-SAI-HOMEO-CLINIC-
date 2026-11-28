import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DEFAULT_CLINIC_SETTINGS } from '../data/defaultClinicData';
import {
  AppointmentRequest,
  AppointmentStatus,
  ClinicSettings,
  ContactMessage,
} from '../types/clinic';

const SETTINGS_COLLECTION = 'clinicSettings';
const SETTINGS_DOC_ID = 'main';
const APPOINTMENTS_COLLECTION = 'appointments';
const CONTACT_COLLECTION = 'contactMessages';

const LOCAL_SETTINGS_KEY = 'sri_sai_clinic_settings_v1';
const LOCAL_APPOINTMENTS_KEY = 'sri_sai_appointments_v1';
const LOCAL_CONTACTS_KEY = 'sri_sai_contact_messages_v1';

function mergeWithDefaults(partial?: Partial<ClinicSettings> | null): ClinicSettings {
  if (!partial) return DEFAULT_CLINIC_SETTINGS;
  return {
    ...DEFAULT_CLINIC_SETTINGS,
    ...partial,
    doctor: {
      ...DEFAULT_CLINIC_SETTINGS.doctor,
      ...(partial.doctor || {}),
    },
    timings:
      Array.isArray(partial.timings) && partial.timings.length === 7
        ? partial.timings
        : DEFAULT_CLINIC_SETTINGS.timings,
    services:
      Array.isArray(partial.services) && partial.services.length > 0
        ? partial.services
        : DEFAULT_CLINIC_SETTINGS.services,
  };
}

export async function fetchClinicSettings(): Promise<ClinicSettings> {
  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const merged = mergeWithDefaults(snap.data() as Partial<ClinicSettings>);
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(merged));
        return merged;
      }
      return DEFAULT_CLINIC_SETTINGS;
    } catch (error) {
      console.error('Failed to load clinic settings from Firestore:', error);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<ClinicSettings>);
    }
  } catch {
    // ignore storage errors
  }

  return DEFAULT_CLINIC_SETTINGS;
}

export async function saveClinicSettings(settings: ClinicSettings): Promise<ClinicSettings> {
  const payload: ClinicSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const ref = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    await setDoc(ref, payload, { merge: true });
  }

  try {
    localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }

  return payload;
}

export type NewAppointmentInput = Omit<AppointmentRequest, 'id' | 'status' | 'createdAt'>;

export async function createAppointmentRequest(
  input: NewAppointmentInput
): Promise<AppointmentRequest> {
  const createdAt = new Date().toISOString();
  const baseData: Omit<AppointmentRequest, 'id'> = {
    ...input,
    status: 'pending',
    createdAt,
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, APPOINTMENTS_COLLECTION), baseData);
    return {
      id: docRef.id,
      ...baseData,
    };
  }

  const localId = `REQ-${Date.now().toString(36).toUpperCase()}`;
  const created: AppointmentRequest = {
    id: localId,
    ...baseData,
  };

  try {
    const existing = await fetchAppointments();
    localStorage.setItem(LOCAL_APPOINTMENTS_KEY, JSON.stringify([created, ...existing]));
  } catch {
    // ignore storage errors
  }

  return created;
}

export async function fetchAppointments(): Promise<AppointmentRequest[]> {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, APPOINTMENTS_COLLECTION), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<AppointmentRequest, 'id'>),
    }));
  }

  try {
    const raw = localStorage.getItem(LOCAL_APPOINTMENTS_KEY);
    if (raw) {
      return JSON.parse(raw) as AppointmentRequest[];
    }
  } catch {
    // ignore
  }
  return [];
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  adminNotes?: string
): Promise<void> {
  const updatedAt = new Date().toISOString();

  if (isFirebaseConfigured && db) {
    const ref = doc(db, APPOINTMENTS_COLLECTION, id);
    await updateDoc(ref, {
      status,
      adminNotes: adminNotes ?? '',
      updatedAt,
    });
    return;
  }

  const list = await fetchAppointments();
  const next = list.map((item) =>
    item.id === id ? { ...item, status, adminNotes: adminNotes ?? '', updatedAt } : item
  );
  localStorage.setItem(LOCAL_APPOINTMENTS_KEY, JSON.stringify(next));
}

export type NewContactInput = Omit<ContactMessage, 'id' | 'createdAt' | 'status'>;

export async function createContactMessage(input: NewContactInput): Promise<ContactMessage> {
  const createdAt = new Date().toISOString();
  const baseData: Omit<ContactMessage, 'id'> = {
    ...input,
    createdAt,
    status: 'new',
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, CONTACT_COLLECTION), baseData);
    return { id: docRef.id, ...baseData };
  }

  const created: ContactMessage = {
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    ...baseData,
  };

  try {
    const existing = await fetchContactMessages();
    localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify([created, ...existing]));
  } catch {
    // ignore
  }

  return created;
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, CONTACT_COLLECTION), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<ContactMessage, 'id'>),
    }));
  }

  try {
    const raw = localStorage.getItem(LOCAL_CONTACTS_KEY);
    if (raw) {
      return JSON.parse(raw) as ContactMessage[];
    }
  } catch {
    // ignore
  }

  return [];
}

export async function markContactMessageReviewed(id: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, CONTACT_COLLECTION, id), { status: 'reviewed' });
    return;
  }

  const list = await fetchContactMessages();
  const next = list.map((item) => (item.id === id ? { ...item, status: 'reviewed' as const } : item));
  localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify(next));
}
