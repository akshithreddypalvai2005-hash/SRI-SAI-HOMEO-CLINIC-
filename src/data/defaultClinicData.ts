import { ClinicSettings, DayTiming, ServiceItem } from '../types/clinic';

export const CLINIC_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/MyQvvEYW3rNHNeZF7';

export const DEFAULT_TIMINGS: DayTiming[] = [
  {
    day: 'Monday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
  {
    day: 'Tuesday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
  {
    day: 'Wednesday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
  {
    day: 'Thursday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
  {
    day: 'Friday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
  {
    day: 'Saturday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
  {
    day: 'Sunday',
    morningOpen: '',
    morningClose: '',
    eveningOpen: '',
    eveningClose: '',
    isClosed: false,
    notes: '',
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'general-consultation',
    title: 'General Homeopathic Consultation',
    summary:
      'Individualized constitutional case-taking focusing on overall well-being, lifestyle factors, and gentle supportive care.',
    focusAreas: ['Comprehensive case review', 'Personalized follow-up', 'Acute & recurring concerns'],
    iconName: 'Stethoscope',
    isActive: true,
  },
  {
    id: 'skin-hair-care',
    title: 'Skin and Hair Care',
    summary:
      'Consultation category addressing recurring skin sensitivities, scalp concerns, and holistic supportive management.',
    focusAreas: ['Sensitive & dry skin', 'Scalp & hair concerns', 'Seasonal skin flare-ups'],
    iconName: 'Sparkles',
    isActive: true,
  },
  {
    id: 'allergy-care',
    title: 'Allergy Care',
    summary:
      'Personalized homeopathic evaluation for seasonal sensitivities, dust responses, and recurring allergic triggers.',
    focusAreas: ['Seasonal sneezing', 'Environmental sensitivities', 'Individualized guidance'],
    iconName: 'ShieldCheck',
    isActive: true,
  },
  {
    id: 'respiratory-health',
    title: 'Respiratory Health',
    summary:
      'Supportive homeopathic consultation for seasonal coughs, sinus discomfort, and everyday breathing wellness.',
    focusAreas: ['Sinus & nasal comfort', 'Seasonal throat care', 'Long-term wellness plans'],
    iconName: 'Wind',
    isActive: true,
  },
  {
    id: 'digestive-health',
    title: 'Digestive Health',
    summary:
      'Gentle consultation support for everyday digestive balance, appetite patterns, and dietary comfort.',
    focusAreas: ['Acidity & bloating', 'Routine bowel comfort', 'Lifestyle & dietary review'],
    iconName: 'HeartPulse',
    isActive: true,
  },
  {
    id: 'joint-muscle-care',
    title: 'Joint and Muscle Care',
    summary:
      'Consultation for joint stiffness, mobility support, and everyday musculoskeletal comfort across age groups.',
    focusAreas: ['Joint stiffness support', 'Posture & strain review', 'Mobility-focused care'],
    iconName: 'Activity',
    isActive: true,
  },
  {
    id: 'womens-health',
    title: "Women's Health",
    summary:
      'Private, empathetic homeopathic consultations tailored to women across different life stages.',
    focusAreas: ['Cycle comfort & balance', 'Stress & wellness support', 'Respectful private care'],
    iconName: 'Flower2',
    isActive: true,
  },
  {
    id: 'childrens-health',
    title: "Children's Health",
    summary:
      'Gentle, child-friendly homeopathic consultations designed for growing children and reassuring parental guidance.',
    focusAreas: ['Gentle remedy format', 'Seasonal wellness support', 'Parent-guided follow-ups'],
    iconName: 'Baby',
    isActive: true,
  },
];

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  clinicName: 'Sri Sai Homeo Clinic',
  tagline: 'Personalized Homeopathic Consultation and Patient Care.',
  phone: '+91 9440204517',
  whatsappNumber: '919440204517',
  address: 'SR-520, Sagar Rd, Sriramana Colony, Hastinapuram, Hyderabad, Telangana 500079',
  mapsUrl: CLINIC_GOOGLE_MAPS_URL,
  doctor: {
    name: '',
    qualifications: '',
    experience: '',
    background: '',
    photoUrl: '',
  },
  timings: DEFAULT_TIMINGS,
  services: DEFAULT_SERVICES,
};
