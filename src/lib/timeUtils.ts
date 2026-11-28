import { AppointmentRequest, DayOfWeek, DayTiming } from '../types/clinic';

const DAYS_ORDER: DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isPastDate(dateStr: string): boolean {
  if (!dateStr) return false;
  return dateStr < getTodayLocalISO();
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatSessionRange(open: string, close: string): string {
  if (!open || !close) return 'Not specified';
  return `${formatTime12h(open)} – ${formatTime12h(close)}`;
}

function toMinutes(time24: string): number | null {
  if (!time24 || !time24.includes(':')) return null;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export interface LiveClinicStatus {
  state: 'open' | 'closed' | 'unconfigured';
  label: string;
  detail: string;
  todayDay: DayOfWeek;
}

export function hasAnyConfiguredTiming(timings: DayTiming[]): boolean {
  return timings.some(
    (t) =>
      t.isClosed ||
      (t.morningOpen && t.morningClose) ||
      (t.eveningOpen && t.eveningClose)
  );
}

export function getLiveClinicStatus(timings: DayTiming[]): LiveClinicStatus {
  // Compute current time in India Standard Time (Asia/Kolkata)
  const now = new Date();
  const istParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekdayPart = istParts.find((p) => p.type === 'weekday')?.value as DayOfWeek | undefined;
  const hourPart = Number(istParts.find((p) => p.type === 'hour')?.value ?? now.getHours());
  const minPart = Number(istParts.find((p) => p.type === 'minute')?.value ?? now.getMinutes());

  const todayDay: DayOfWeek = weekdayPart || DAYS_ORDER[now.getDay()];
  const currentMins = (hourPart === 24 ? 0 : hourPart) * 60 + minPart;

  const todayTiming = timings.find((t) => t.day === todayDay);

  if (!todayTiming) {
    return {
      state: 'unconfigured',
      label: 'Timings Pending Update',
      detail: 'Please call the clinic to confirm today’s consultation hours.',
      todayDay,
    };
  }

  if (todayTiming.isClosed) {
    return {
      state: 'closed',
      label: 'Closed Today',
      detail: `${todayDay} is marked as a closed day.`,
      todayDay,
    };
  }

  const mOpen = toMinutes(todayTiming.morningOpen);
  const mClose = toMinutes(todayTiming.morningClose);
  const eOpen = toMinutes(todayTiming.eveningOpen);
  const eClose = toMinutes(todayTiming.eveningClose);

  const hasMorning = mOpen !== null && mClose !== null;
  const hasEvening = eOpen !== null && eClose !== null;

  if (!hasMorning && !hasEvening) {
    return {
      state: 'unconfigured',
      label: 'Hours Not Yet Updated',
      detail: `Clinic hours for ${todayDay} have not been published yet. Please call to confirm.`,
      todayDay,
    };
  }

  if (hasMorning && currentMins >= mOpen! && currentMins < mClose!) {
    return {
      state: 'open',
      label: 'Open Now • Morning Session',
      detail: `Morning consultation hours until ${formatTime12h(todayTiming.morningClose)}.`,
      todayDay,
    };
  }

  if (hasEvening && currentMins >= eOpen! && currentMins < eClose!) {
    return {
      state: 'open',
      label: 'Open Now • Evening Session',
      detail: `Evening consultation hours until ${formatTime12h(todayTiming.eveningClose)}.`,
      todayDay,
    };
  }

  if (hasMorning && currentMins < mOpen!) {
    return {
      state: 'closed',
      label: 'Currently Closed',
      detail: `Morning session opens at ${formatTime12h(todayTiming.morningOpen)}.`,
      todayDay,
    };
  }

  if (hasEvening && currentMins < eOpen!) {
    return {
      state: 'closed',
      label: 'Between Sessions (Closed)',
      detail: `Evening session opens at ${formatTime12h(todayTiming.eveningOpen)}.`,
      todayDay,
    };
  }

  return {
    state: 'closed',
    label: 'Closed for Today',
    detail: `Consultation sessions for ${todayDay} have concluded.`,
    todayDay,
  };
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function normalizeWhatsAppDigits(phone: string): string {
  const digits = sanitizePhoneDigits(phone);
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildAppointmentWhatsAppMessage(
  appointment: Pick<
    AppointmentRequest,
    | 'id'
    | 'fullName'
    | 'mobileNumber'
    | 'age'
    | 'gender'
    | 'preferredDate'
    | 'preferredTime'
    | 'consultationType'
    | 'message'
  >,
  clinicName: string
): string {
  const lines = [
    `Hello ${clinicName},`,
    `I would like to request an appointment:`,
    ``,
    `*Request Ref:* ${appointment.id}`,
    `*Patient Name:* ${appointment.fullName}`,
    `*Mobile:* ${appointment.mobileNumber}`,
    `*Age:* ${appointment.age} yrs`,
    appointment.gender && appointment.gender !== 'Prefer not to say'
      ? `*Gender:* ${appointment.gender}`
      : null,
    `*Preferred Date:* ${formatReadableDate(appointment.preferredDate)}`,
    `*Preferred Time:* ${appointment.preferredTime}`,
    `*Consultation Category:* ${appointment.consultationType}`,
    appointment.message?.trim() ? `*Note:* ${appointment.message.trim()}` : null,
    ``,
    `Please confirm if this slot is available. Thank you.`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  const digits = normalizeWhatsAppDigits(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
