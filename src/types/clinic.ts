export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface DayTiming {
  day: DayOfWeek;
  morningOpen: string;
  morningClose: string;
  eveningOpen: string;
  eveningClose: string;
  isClosed: boolean;
  notes?: string;
}

export interface DoctorProfile {
  name: string;
  qualifications: string;
  experience: string;
  background: string;
  photoUrl: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  focusAreas: string[];
  iconName: string;
  isActive: boolean;
}

export interface ClinicSettings {
  clinicName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  mapsUrl: string;
  doctor: DoctorProfile;
  timings: DayTiming[];
  services: ServiceItem[];
  updatedAt?: string;
}

export type AppointmentStatus = 'pending' | 'approved' | 'rejected';

export type GenderOption = 'Prefer not to say' | 'Female' | 'Male' | 'Other';

export interface AppointmentRequest {
  id: string;
  fullName: string;
  mobileNumber: string;
  age: number;
  gender: GenderOption;
  preferredDate: string;
  preferredTime: string;
  consultationType: string;
  message: string;
  status: AppointmentStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  mobileNumber: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'new' | 'reviewed';
}

export interface SavedPatientProfile {
  fullName: string;
  mobileNumber: string;
  age: string;
  gender: GenderOption;
  consultationType?: string;
  updatedAt: string;
}
