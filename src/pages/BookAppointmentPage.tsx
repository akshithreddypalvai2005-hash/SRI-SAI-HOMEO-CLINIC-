import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { useClinic } from '../context/ClinicContext';
import { createAppointmentRequest } from '../lib/clinicService';
import {
  clearSavedPatientProfile,
  loadSavedPatientProfile,
  savePatientProfile,
} from '../lib/patientMemory';
import {
  buildAppointmentWhatsAppMessage,
  buildWhatsAppUrl,
  formatReadableDate,
  getTodayLocalISO,
  isPastDate,
  sanitizePhoneDigits,
} from '../lib/timeUtils';
import { AppointmentRequest, GenderOption } from '../types/clinic';

const TIME_SUGGESTIONS = [
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM',
];

interface FormErrors {
  fullName?: string;
  mobileNumber?: string;
  age?: string;
  preferredDate?: string;
  preferredTime?: string;
  consultationType?: string;
}

export const BookAppointmentPage: React.FC = () => {
  const { settings } = useClinic();
  const [searchParams] = useSearchParams();
  const todayISO = getTodayLocalISO();

  const serviceOptions = useMemo(() => {
    const active = settings.services.filter((s) => s.isActive).map((s) => s.title);
    return active.length > 0 ? active : ['General Homeopathic Consultation'];
  }, [settings.services]);

  const queryService = searchParams.get('service') || '';

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<GenderOption>('Prefer not to say');
  const [preferredDate, setPreferredDate] = useState(todayISO);
  const [preferredTime, setPreferredTime] = useState('');
  const [consultationType, setConsultationType] = useState(
    queryService || serviceOptions[0] || 'General Homeopathic Consultation'
  );
  const [message, setMessage] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [restoredFromMemory, setRestoredFromMemory] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<AppointmentRequest | null>(null);
  const [whatsappMessage, setWhatsappMessage] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Restore saved patient profile for returning visitors
  useEffect(() => {
    const saved = loadSavedPatientProfile();
    if (saved) {
      setFullName(saved.fullName);
      setMobileNumber(saved.mobileNumber);
      setAge(saved.age);
      setGender(saved.gender || 'Prefer not to say');
      if (!queryService && saved.consultationType && serviceOptions.includes(saved.consultationType)) {
        setConsultationType(saved.consultationType);
      }
      setRestoredFromMemory(true);
    }
  }, [queryService, serviceOptions]);

  // Keep consultationType synced if query param or services load later
  useEffect(() => {
    if (queryService && serviceOptions.includes(queryService)) {
      setConsultationType(queryService);
    } else if (!consultationType && serviceOptions.length > 0) {
      setConsultationType(serviceOptions[0]);
    }
  }, [queryService, serviceOptions, consultationType]);

  const handleClearSavedDetails = () => {
    clearSavedPatientProfile();
    setFullName('');
    setMobileNumber('');
    setAge('');
    setGender('Prefer not to say');
    setRestoredFromMemory(false);
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the patient’s full name (at least 2 characters).';
    }

    const digits = sanitizePhoneDigits(mobileNumber);
    if (digits.length < 10 || digits.length > 15) {
      nextErrors.mobileNumber = 'Please enter a valid 10-digit mobile number.';
    }

    const parsedAge = Number(age);
    if (!age.trim() || Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 120) {
      nextErrors.age = 'Please enter a valid age between 0 and 120.';
    }

    if (!preferredDate) {
      nextErrors.preferredDate = 'Please select a preferred appointment date.';
    } else if (isPastDate(preferredDate)) {
      nextErrors.preferredDate = 'Past dates cannot be selected. Please choose today or an upcoming date.';
    }

    if (!preferredTime.trim()) {
      nextErrors.preferredTime = 'Please choose or enter a preferred appointment time.';
    }

    if (!consultationType.trim()) {
      nextErrors.consultationType = 'Please select a consultation category.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      if (rememberMe) {
        savePatientProfile({
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          age: age.trim(),
          gender,
          consultationType,
        });
      } else {
        clearSavedPatientProfile();
      }

      const created = await createAppointmentRequest({
        fullName: fullName.trim(),
        mobileNumber: mobileNumber.trim(),
        age: Number(age),
        gender,
        preferredDate,
        preferredTime: preferredTime.trim(),
        consultationType,
        message: message.trim(),
      });

      const waMsg = buildAppointmentWhatsAppMessage(created, settings.clinicName);
      const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMsg);

      setSubmittedRequest(created);
      setWhatsappMessage(waMsg);

      // Open WhatsApp with the clinic's configured number
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error('Appointment submission failed:', err);
      setSubmitError(
        'We could not submit your appointment request right now. Please try again or call the clinic directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;

  return (
    <>
      <PageMeta
        title={`Book Appointment | ${settings.clinicName}`}
        description={`Request a personalized homeopathic consultation at ${settings.clinicName}. Appointments are confirmed after clinic approval.`}
      />

      <section className="border-b border-emerald-100 bg-gradient-to-b from-mint-soft to-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3.5 py-1 text-xs font-semibold text-clinic-800">
              <Calendar className="h-3.5 w-3.5" />
              Appointment Request
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold text-clinic-950 sm:text-5xl">
              Book an Appointment Request
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Submit your preferred date and consultation category below. After submitting,
              you can send your request straight to the clinic on WhatsApp.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Main Form or Confirmation */}
            <div className="lg:col-span-8">
              {submittedRequest ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card-premium space-y-6 p-6 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-clinic-800">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                        Status: Pending Clinic Approval
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-semibold text-clinic-950 sm:text-3xl">
                        Appointment Request Submitted
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Reference ID:{' '}
                        <span className="font-mono font-semibold text-clinic-900">
                          {submittedRequest.id}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* IMPORTANT Approval Disclaimer */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                      <div>
                        <p className="font-semibold">
                          Important: Your appointment is NOT confirmed yet.
                        </p>
                        <p className="mt-1 leading-relaxed text-amber-900">
                          Submitting this form creates an appointment request only. Your
                          slot is confirmed strictly after the clinic reviews availability
                          and sends approval via phone or WhatsApp.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="grid gap-3 rounded-2xl border border-emerald-100 bg-mint-soft/60 p-5 text-sm sm:grid-cols-2">
                    <div>
                      <span className="text-xs font-medium text-slate-500">Patient Name</span>
                      <p className="font-semibold text-clinic-950">
                        {submittedRequest.fullName}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-500">Mobile Number</span>
                      <p className="font-semibold text-clinic-950">
                        {submittedRequest.mobileNumber}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-500">
                        Preferred Date &amp; Time
                      </span>
                      <p className="font-semibold text-clinic-950">
                        {formatReadableDate(submittedRequest.preferredDate)} •{' '}
                        {submittedRequest.preferredTime}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-500">
                        Consultation Category
                      </span>
                      <p className="font-semibold text-clinic-950">
                        {submittedRequest.consultationType}
                      </p>
                    </div>
                  </div>

                  {/* WhatsApp Action */}
                  <div className="rounded-2xl border border-emerald-200 bg-white p-5">
                    <h3 className="font-sans text-base font-semibold text-clinic-950">
                      Send Request via WhatsApp
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      If WhatsApp did not open automatically, click the button below to
                      send your pre-filled appointment request to the clinic.
                    </p>
                    <pre className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700 ring-1 ring-slate-200">
                      {whatsappMessage}
                    </pre>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <a
                        href={buildWhatsAppUrl(settings.whatsappNumber, whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Open WhatsApp &amp; Send Request
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyWhatsApp}
                        className="btn-secondary"
                      >
                        {copiedMsg ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-600" />
                            Message Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            Copy Message
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedRequest(null);
                          setMessage('');
                        }}
                        className="btn-mint"
                      >
                        Book Another Request
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="card-premium space-y-6 p-6 sm:p-8"
                >
                  {/* Saved patient memory banner */}
                  {restoredFromMemory && (
                    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-mint-soft p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-clinic-800" />
                        <div className="text-xs sm:text-sm">
                          <p className="font-semibold text-clinic-950">
                            Welcome back! Your saved details are pre-filled.
                          </p>
                          <p className="text-slate-600">
                            You can edit any field below or clear your saved details.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearSavedDetails}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-clinic-900 transition hover:bg-clinic-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Clear Saved Details
                      </button>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Full Name */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="fullName"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                        }}
                        placeholder="Enter patient's full name"
                        className={`input-field ${errors.fullName ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''}`}
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label
                        htmlFor="mobileNumber"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="mobileNumber"
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => {
                          setMobileNumber(e.target.value);
                          if (errors.mobileNumber)
                            setErrors((p) => ({ ...p, mobileNumber: undefined }));
                        }}
                        placeholder="e.g. 9876543210"
                        className={`input-field ${errors.mobileNumber ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''}`}
                      />
                      {errors.mobileNumber && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>

                    {/* Age & Gender */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="age"
                          className="mb-1.5 block text-sm font-semibold text-clinic-950"
                        >
                          Age <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="age"
                          type="number"
                          min={0}
                          max={120}
                          required
                          value={age}
                          onChange={(e) => {
                            setAge(e.target.value);
                            if (errors.age) setErrors((p) => ({ ...p, age: undefined }));
                          }}
                          placeholder="Years"
                          className={`input-field ${errors.age ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''}`}
                        />
                        {errors.age && (
                          <p className="mt-1.5 text-xs font-medium text-red-600">{errors.age}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="gender"
                          className="mb-1.5 block text-sm font-semibold text-clinic-950"
                        >
                          Gender <span className="text-xs font-normal text-slate-400">(Optional)</span>
                        </label>
                        <select
                          id="gender"
                          value={gender}
                          onChange={(e) => setGender(e.target.value as GenderOption)}
                          className="input-field"
                        >
                          <option value="Prefer not to say">Prefer not to say</option>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    {/* Preferred Date */}
                    <div>
                      <label
                        htmlFor="preferredDate"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Preferred Appointment Date <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="preferredDate"
                        type="date"
                        required
                        min={todayISO}
                        value={preferredDate}
                        onChange={(e) => {
                          setPreferredDate(e.target.value);
                          if (errors.preferredDate)
                            setErrors((p) => ({ ...p, preferredDate: undefined }));
                        }}
                        className={`input-field ${errors.preferredDate ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''}`}
                      />
                      {errors.preferredDate && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          {errors.preferredDate}
                        </p>
                      )}
                    </div>

                    {/* Consultation Type */}
                    <div>
                      <label
                        htmlFor="consultationType"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Consultation Type <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="consultationType"
                        required
                        value={consultationType}
                        onChange={(e) => {
                          setConsultationType(e.target.value);
                          if (errors.consultationType)
                            setErrors((p) => ({ ...p, consultationType: undefined }));
                        }}
                        className="input-field"
                      >
                        {serviceOptions.map((title) => (
                          <option key={title} value={title}>
                            {title}
                          </option>
                        ))}
                      </select>
                      {errors.consultationType && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          {errors.consultationType}
                        </p>
                      )}
                    </div>

                    {/* Preferred Time */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="preferredTime"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Preferred Appointment Time <span className="text-red-600">*</span>
                      </label>
                      <div className="mb-3 flex flex-wrap gap-2">
                        {TIME_SUGGESTIONS.map((slot) => {
                          const selected = preferredTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                setPreferredTime(slot);
                                if (errors.preferredTime)
                                  setErrors((p) => ({ ...p, preferredTime: undefined }));
                              }}
                              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                selected
                                  ? 'bg-clinic-800 text-white shadow-sm'
                                  : 'border border-emerald-100 bg-mint-soft text-clinic-900 hover:border-clinic-300 hover:bg-clinic-50'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        id="preferredTime"
                        type="text"
                        required
                        value={preferredTime}
                        onChange={(e) => {
                          setPreferredTime(e.target.value);
                          if (errors.preferredTime)
                            setErrors((p) => ({ ...p, preferredTime: undefined }));
                        }}
                        placeholder="Select a time above or enter preferred time (e.g. 11:15 AM)"
                        className={`input-field ${errors.preferredTime ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''}`}
                      />
                      {errors.preferredTime && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          {errors.preferredTime}
                        </p>
                      )}
                    </div>

                    {/* Additional Message */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="message"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Additional Message{' '}
                        <span className="text-xs font-normal text-slate-400">
                          (Optional — brief scheduling note only)
                        </span>
                      </label>
                      <textarea
                        id="message"
                        rows={3}
                        maxLength={400}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Any preferred session or brief scheduling note (no sensitive medical records needed here)"
                        className="input-field resize-none"
                      />
                    </div>
                  </div>

                  {/* Remember details toggle */}
                  <div className="rounded-2xl border border-emerald-100 bg-mint-soft/50 p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-clinic-300 text-clinic-800 focus:ring-clinic-600"
                      />
                      <span className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                        <strong className="font-semibold text-clinic-950">
                          Remember my details on this browser
                        </strong>{' '}
                        — Next time you visit, your Name, Mobile Number, Age, and Gender
                        will be automatically pre-filled so booking is faster. You can
                        edit or clear them anytime.
                      </span>
                    </label>
                  </div>

                  {/* Confirmation Notice */}
                  <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <p>
                      An appointment is <strong>only confirmed after clinic approval</strong>.
                      Submitting this form sends a booking request and opens WhatsApp so you
                      can message the clinic directly.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-3.5 text-base"
                  >
                    {submitting ? (
                      'Submitting Appointment Request...'
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Submit Request &amp; Continue to WhatsApp
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Sidebar Info */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="card-premium p-6">
                <h2 className="font-display text-xl font-semibold text-clinic-950">
                  How Booking Works
                </h2>
                <ol className="mt-4 space-y-4 text-sm text-slate-600">
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clinic-800 text-xs font-bold text-white">
                      1
                    </span>
                    <span>
                      Enter your basic details and preferred consultation date &amp; time.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clinic-800 text-xs font-bold text-white">
                      2
                    </span>
                    <span>
                      Your request is logged for clinic review and WhatsApp opens with a
                      ready-to-send message.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clinic-800 text-xs font-bold text-white">
                      3
                    </span>
                    <span>
                      Our clinic confirms your slot after checking availability via phone or
                      WhatsApp.
                    </span>
                  </li>
                </ol>
              </div>

              <div className="card-premium space-y-4 p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-clinic-950">
                  <ShieldCheck className="h-5 w-5 text-clinic-700" />
                  Patient Privacy Notice
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  To protect your privacy, we do not ask for detailed medical histories,
                  lab reports, or identification documents on this form. Clinical details
                  are discussed directly during your consultation.
                </p>
              </div>

              <div className="card-premium space-y-3 bg-mint-soft/70 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-clinic-800">
                  Need Urgent Assistance?
                </p>
                <a href={phoneHref} className="btn-secondary w-full justify-center">
                  <Phone className="h-4 w-4 text-clinic-700" />
                  Call {settings.phone}
                </a>
                <Link to="/timings" className="btn-mint w-full justify-center">
                  <Clock className="h-4 w-4" />
                  View Clinic Timings
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
};
