import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  History,
  Inbox,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { PageLoader } from '../components/PageLoader';
import { PageMeta } from '../components/PageMeta';
import { useClinic } from '../context/ClinicContext';
import {
  fetchAppointments,
  fetchContactMessages,
  markContactMessageReviewed,
  updateAppointmentStatus,
} from '../lib/clinicService';
import { auth } from '../lib/firebase';
import {
  buildWhatsAppUrl,
  formatReadableDate,
  normalizeWhatsAppDigits,
} from '../lib/timeUtils';
import {
  AppointmentRequest,
  AppointmentStatus,
  ClinicSettings,
  ContactMessage,
  ServiceItem,
} from '../types/clinic';

type AdminTab = 'appointments' | 'timings' | 'clinic' | 'services' | 'inquiries';

const ICON_OPTIONS = [
  'Stethoscope',
  'Sparkles',
  'ShieldCheck',
  'Wind',
  'HeartPulse',
  'Activity',
  'Flower2',
  'Baby',
  'Leaf',
];

export const AdminDashboardPage: React.FC = () => {
  const { settings, firebaseReady, adminUser, authLoading, updateSettings } = useClinic();

  // Auth login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [appointments, setAppointments] = useState<AppointmentRequest[]>([]);
  const [inquiries, setInquiries] = useState<ContactMessage[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Editable clinic settings draft
  const [draft, setDraft] = useState<ClinicSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveBanner, setSaveBanner] = useState('');
  const [saveError, setSaveError] = useState('');

  // New service form
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServiceSummary, setNewServiceSummary] = useState('');
  const [newServiceIcon, setNewServiceIcon] = useState('Stethoscope');

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const loadAdminRecords = useCallback(async () => {
    if (!adminUser) return;
    setLoadingData(true);
    try {
      const [appts, msgs] = await Promise.all([fetchAppointments(), fetchContactMessages()]);
      setAppointments(appts);
      setInquiries(msgs);
    } catch (err) {
      console.error('Failed to load admin records:', err);
    } finally {
      setLoadingData(false);
    }
  }, [adminUser]);

  useEffect(() => {
    if (adminUser) {
      void loadAdminRecords();
    }
  }, [adminUser, loadAdminRecords]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!auth) {
      setLoginError('Firebase Authentication is not configured.');
      return;
    }
    setLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err) {
      console.error('Admin login error:', err);
      setLoginError('Invalid email or password, or account does not exist in Firebase Auth.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  const handleAppointmentDecision = async (
    id: string,
    status: AppointmentStatus,
    adminNotes?: string
  ) => {
    setUpdatingId(id);
    try {
      await updateAppointmentStatus(id, status, adminNotes);
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status, adminNotes: adminNotes ?? item.adminNotes }
            : item
        )
      );
    } catch (err) {
      console.error('Failed to update appointment status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    setSaveBanner('');
    setSaveError('');
    try {
      await updateSettings({
        ...draft,
        whatsappNumber: normalizeWhatsAppDigits(draft.whatsappNumber || draft.phone),
      });
      setSaveBanner('Clinic settings saved successfully and updated across the website.');
      setTimeout(() => setSaveBanner(''), 4000);
    } catch (err) {
      console.error('Failed to save clinic settings:', err);
      setSaveError(
        'Could not save settings. Verify your Firebase connection and Firestore security rules.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const copyMondayToWeekdays = () => {
    const monday = draft.timings.find((t) => t.day === 'Monday');
    if (!monday) return;
    setDraft((prev) => ({
      ...prev,
      timings: prev.timings.map((t) =>
        ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].includes(t.day)
          ? {
              ...t,
              morningOpen: monday.morningOpen,
              morningClose: monday.morningClose,
              eveningOpen: monday.eveningOpen,
              eveningClose: monday.eveningClose,
              isClosed: monday.isClosed,
            }
          : t
      ),
    }));
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceTitle.trim()) return;

    const newItem: ServiceItem = {
      id: `svc-${Date.now().toString(36)}`,
      title: newServiceTitle.trim(),
      summary:
        newServiceSummary.trim() ||
        'Personalized homeopathic consultation and supportive care.',
      focusAreas: ['Individualized evaluation'],
      iconName: newServiceIcon,
      isActive: true,
    };

    setDraft((prev) => ({
      ...prev,
      services: [...prev.services, newItem],
    }));
    setNewServiceTitle('');
    setNewServiceSummary('');
  };

  const handleRemoveService = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.mobileNumber.toLowerCase().includes(q) ||
        item.consultationType.toLowerCase().includes(q) ||
        item.preferredDate.includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [appointments, statusFilter, searchTerm]);

  const counts = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === 'pending').length,
      approved: appointments.filter((a) => a.status === 'approved').length,
      rejected: appointments.filter((a) => a.status === 'rejected').length,
    };
  }, [appointments]);

  if (authLoading) {
    return <PageLoader label="Checking admin session..." />;
  }

  // Firebase not configured yet -> clear instructions (never bypass auth or hardcode credentials)
  if (!firebaseReady) {
    return (
      <>
        <PageMeta
          title={`Admin Dashboard | ${settings.clinicName}`}
          description="Secure clinic administration portal."
        />
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="card-premium space-y-5 p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-semibold text-clinic-950">
                  Firebase Configuration Required for Admin Access
                </h1>
                <p className="text-sm text-slate-600">
                  Admin authentication is strictly protected by Firebase Authentication.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-mint-soft/70 p-5 text-sm leading-relaxed text-slate-700">
              <p className="font-semibold text-clinic-950">
                How to enable your Admin Dashboard:
              </p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                <li>
                  Create a Firebase project in the Firebase Console and enable{' '}
                  <strong>Authentication (Email/Password)</strong> and{' '}
                  <strong>Cloud Firestore</strong>.
                </li>
                <li>
                  Create an admin user inside Firebase Console → Authentication → Users.
                </li>
                <li>
                  Copy <code>.env.example</code> to <code>.env</code> and paste your{' '}
                  <code>VITE_FIREBASE_*</code> keys.
                </li>
                <li>
                  Deploy the included <code>firestore.rules</code> file to protect
                  appointments and clinic settings.
                </li>
              </ol>
            </div>
          </div>
        </section>
      </>
    );
  }

  // Unauthenticated -> Firebase Login Screen
  if (!adminUser) {
    return (
      <>
        <PageMeta
          title={`Admin Sign In | ${settings.clinicName}`}
          description="Sign in to manage Sri Sai Homeo Clinic appointments, timings, services, and doctor details."
        />
        <section className="mx-auto max-w-md px-4 py-16 sm:py-24">
          <div className="card-premium p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clinic-100 text-clinic-800">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold text-clinic-950">
              Clinic Admin Sign In
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Sign in with your authorized clinic Firebase account to manage appointments
              and settings.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {loginError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
                >
                  {loginError}
                </div>
              )}

              <div>
                <label
                  htmlFor="adminEmail"
                  className="mb-1.5 block text-sm font-semibold text-clinic-950"
                >
                  Admin Email
                </label>
                <input
                  id="adminEmail"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@clinic.com"
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="adminPassword"
                  className="mb-1.5 block text-sm font-semibold text-clinic-950"
                >
                  Password
                </label>
                <input
                  id="adminPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="btn-primary w-full py-3"
              >
                <ShieldCheck className="h-4 w-4" />
                {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title={`Admin Dashboard | ${settings.clinicName}`}
        description="Manage appointments, clinic timings, doctor profile, and consultation services."
      />

      <section className="border-b border-emerald-100 bg-mint-soft/70 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3 py-1 text-xs font-semibold text-clinic-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authenticated Admin Session
            </span>
            <h1 className="mt-2 font-display text-2xl font-semibold text-clinic-950 sm:text-3xl">
              {settings.clinicName} — Admin Dashboard
            </h1>
            <p className="text-xs text-slate-600">Signed in as {adminUser.email}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void loadAdminRecords()}
              className="btn-secondary py-2 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: 'appointments' as const,
                label: `Appointments (${counts.pending} Pending)`,
                icon: CalendarCheck,
              },
              { id: 'timings' as const, label: 'Clinic Timings', icon: Clock },
              { id: 'clinic' as const, label: 'Doctor & Contact Info', icon: UserRound },
              { id: 'services' as const, label: 'Services', icon: Stethoscope },
              {
                id: 'inquiries' as const,
                label: `Contact Inquiries (${inquiries.filter((i) => i.status === 'new').length})`,
                icon: Inbox,
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-clinic-800 text-white shadow-sm'
                      : 'border border-emerald-100 bg-white text-slate-700 hover:bg-clinic-50'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {saveBanner && (
            <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              {saveBanner}
            </div>
          )}
          {saveError && (
            <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
              {saveError}
            </div>
          )}

          {/* TAB 1: APPOINTMENTS & HISTORY */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid gap-4 sm:grid-cols-4">
                {[
                  { label: 'Total Requests', value: counts.total, tone: 'bg-white text-clinic-950' },
                  { label: 'Pending Review', value: counts.pending, tone: 'bg-amber-50 text-amber-900 border-amber-200' },
                  { label: 'Approved', value: counts.approved, tone: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
                  { label: 'Rejected', value: counts.rejected, tone: 'bg-red-50 text-red-900 border-red-200' },
                ].map((stat) => (
                  <div key={stat.label} className={`card-premium p-5 ${stat.tone}`}>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-75">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-semibold">{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Filter & Search Bar */}
              <div className="card-premium flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                        statusFilter === st
                          ? 'bg-clinic-800 text-white'
                          : 'bg-mint-soft text-slate-700 hover:bg-clinic-100'
                      }`}
                    >
                      {st === 'all' ? 'All History' : st}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search patient, mobile, date..."
                    className="input-field py-2 pl-9 text-xs"
                  />
                </div>
              </div>

              {/* Appointment List */}
              {loadingData ? (
                <PageLoader label="Loading appointment requests..." />
              ) : filteredAppointments.length === 0 ? (
                <div className="card-premium p-12 text-center">
                  <History className="mx-auto h-10 w-10 text-clinic-300" />
                  <p className="mt-3 font-medium text-slate-700">
                    No appointment requests found for the selected filter.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAppointments.map((appt) => {
                    const patientWaMsg = `Hello ${appt.fullName}, regarding your appointment request at ${settings.clinicName} for ${formatReadableDate(appt.preferredDate)} at ${appt.preferredTime}: your request status is currently *${appt.status.toUpperCase()}*.`;
                    const patientWaHref = buildWhatsAppUrl(appt.mobileNumber, patientWaMsg);

                    return (
                      <div key={appt.id} className="card-premium p-5 sm:p-6">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h2 className="font-sans text-lg font-semibold text-clinic-950">
                                {appt.fullName}
                              </h2>
                              <span
                                className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                                  appt.status === 'approved'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : appt.status === 'rejected'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {appt.status}
                              </span>
                              <span className="rounded-lg bg-mint-soft px-2.5 py-0.5 text-xs font-medium text-clinic-800">
                                {appt.consultationType}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 sm:text-sm">
                              <span>
                                <strong>Date:</strong> {formatReadableDate(appt.preferredDate)}
                              </span>
                              <span>
                                <strong>Time:</strong> {appt.preferredTime}
                              </span>
                              <span>
                                <strong>Mobile:</strong> {appt.mobileNumber}
                              </span>
                              <span>
                                <strong>Age/Gender:</strong> {appt.age} yrs • {appt.gender}
                              </span>
                            </div>

                            {appt.message && (
                              <p className="rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-700">
                                <strong>Note:</strong> {appt.message}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={updatingId === appt.id || appt.status === 'approved'}
                              onClick={() => void handleAppointmentDecision(appt.id, 'approved')}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept
                            </button>

                            <button
                              type="button"
                              disabled={updatingId === appt.id || appt.status === 'rejected'}
                              onClick={() => void handleAppointmentDecision(appt.id, 'rejected')}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>

                            <a
                              href={patientWaHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-mint-soft px-3.5 py-2 text-xs font-semibold text-clinic-900 transition hover:bg-clinic-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                              Notify Patient
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CLINIC TIMINGS */}
          {activeTab === 'timings' && (
            <div className="card-premium space-y-6 p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-clinic-950">
                    Manage Clinic Timings (Monday – Sunday)
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Set morning and evening consultation sessions or mark closed days.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyMondayToWeekdays}
                  className="btn-mint py-2 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Monday to Tue–Sat
                </button>
              </div>

              <div className="space-y-4">
                {draft.timings.map((row, idx) => (
                  <div
                    key={row.day}
                    className="grid items-center gap-4 rounded-2xl border border-emerald-100 bg-mint-soft/40 p-4 lg:grid-cols-12"
                  >
                    <div className="flex items-center justify-between lg:col-span-2">
                      <span className="font-semibold text-clinic-950">{row.day}</span>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700 lg:hidden">
                        <input
                          type="checkbox"
                          checked={row.isClosed}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((prev) => ({
                              ...prev,
                              timings: prev.timings.map((t, i) =>
                                i === idx ? { ...t, isClosed: checked } : t
                              ),
                            }));
                          }}
                          className="rounded border-slate-300 text-red-600"
                        />
                        Closed
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2 lg:col-span-4">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500">
                          Morning Open
                        </label>
                        <input
                          type="time"
                          disabled={row.isClosed}
                          value={row.morningOpen}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              timings: prev.timings.map((t, i) =>
                                i === idx ? { ...t, morningOpen: val } : t
                              ),
                            }));
                          }}
                          className="input-field py-2 text-xs disabled:bg-slate-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500">
                          Morning Close
                        </label>
                        <input
                          type="time"
                          disabled={row.isClosed}
                          value={row.morningClose}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              timings: prev.timings.map((t, i) =>
                                i === idx ? { ...t, morningClose: val } : t
                              ),
                            }));
                          }}
                          className="input-field py-2 text-xs disabled:bg-slate-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 lg:col-span-4">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500">
                          Evening Open
                        </label>
                        <input
                          type="time"
                          disabled={row.isClosed}
                          value={row.eveningOpen}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              timings: prev.timings.map((t, i) =>
                                i === idx ? { ...t, eveningOpen: val } : t
                              ),
                            }));
                          }}
                          className="input-field py-2 text-xs disabled:bg-slate-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500">
                          Evening Close
                        </label>
                        <input
                          type="time"
                          disabled={row.isClosed}
                          value={row.eveningClose}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              timings: prev.timings.map((t, i) =>
                                i === idx ? { ...t, eveningClose: val } : t
                              ),
                            }));
                          }}
                          className="input-field py-2 text-xs disabled:bg-slate-100"
                        />
                      </div>
                    </div>

                    <div className="hidden justify-end lg:col-span-2 lg:flex">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={row.isClosed}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((prev) => ({
                              ...prev,
                              timings: prev.timings.map((t, i) =>
                                i === idx ? { ...t, isClosed: checked } : t
                              ),
                            }));
                          }}
                          className="rounded border-slate-300 text-red-600"
                        />
                        Closed Day
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void handleSaveSettings()}
                  className="btn-primary"
                >
                  <Save className="h-4 w-4" />
                  {savingSettings ? 'Saving Timings...' : 'Save Clinic Timings'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: DOCTOR & CLINIC CONTACT INFO */}
          {activeTab === 'clinic' && (
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="card-premium space-y-5 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-clinic-950">
                  <Settings className="h-5 w-5 text-clinic-700" />
                  <h2 className="font-display text-2xl font-semibold">
                    Clinic Contact &amp; Location
                  </h2>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Clinic Phone Number
                  </label>
                  <input
                    type="text"
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    WhatsApp Number (with country code, e.g. 919440204517)
                  </label>
                  <input
                    type="text"
                    value={draft.whatsappNumber}
                    onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                    className="input-field"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Appointment booking requests open WhatsApp to this number.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Clinic Address
                  </label>
                  <textarea
                    rows={3}
                    value={draft.address}
                    onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                    className="input-field resize-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Google Maps Share URL
                  </label>
                  <input
                    type="url"
                    value={draft.mapsUrl}
                    onChange={(e) => setDraft({ ...draft, mapsUrl: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="card-premium space-y-5 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-clinic-950">
                  <UserRound className="h-5 w-5 text-clinic-700" />
                  <h2 className="font-display text-2xl font-semibold">
                    Doctor Information
                  </h2>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Doctor Name
                  </label>
                  <input
                    type="text"
                    value={draft.doctor.name}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        doctor: { ...draft.doctor, name: e.target.value },
                      })
                    }
                    placeholder="Enter doctor's full name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Qualifications
                  </label>
                  <input
                    type="text"
                    value={draft.doctor.qualifications}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        doctor: { ...draft.doctor, qualifications: e.target.value },
                      })
                    }
                    placeholder="e.g. BHMS, MD (Hom.)"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Experience Summary
                  </label>
                  <input
                    type="text"
                    value={draft.doctor.experience}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        doctor: { ...draft.doctor, experience: e.target.value },
                      })
                    }
                    placeholder="Enter actual years / clinical experience"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Professional Background
                  </label>
                  <textarea
                    rows={3}
                    value={draft.doctor.background}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        doctor: { ...draft.doctor, background: e.target.value },
                      })
                    }
                    placeholder="Write a brief verified clinical biography"
                    className="input-field resize-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-clinic-950">
                    Doctor Photo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={draft.doctor.photoUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        doctor: { ...draft.doctor, photoUrl: e.target.value },
                      })
                    }
                    placeholder="https://... (leave blank for placeholder)"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex justify-end lg:col-span-2">
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void handleSaveSettings()}
                  className="btn-primary"
                >
                  <Save className="h-4 w-4" />
                  {savingSettings ? 'Saving Changes...' : 'Save Doctor & Contact Info'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: SERVICES MANAGER */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <form onSubmit={handleAddService} className="card-premium space-y-4 p-6">
                <h2 className="font-display text-xl font-semibold text-clinic-950">
                  Add New Consultation Service
                </h2>
                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      required
                      value={newServiceTitle}
                      onChange={(e) => setNewServiceTitle(e.target.value)}
                      placeholder="Service Category Title"
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={newServiceSummary}
                      onChange={(e) => setNewServiceSummary(e.target.value)}
                      placeholder="Brief consultation description"
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={newServiceIcon}
                      onChange={(e) => setNewServiceIcon(e.target.value)}
                      className="input-field"
                    >
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          Icon: {icon}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap justify-between gap-3">
                  <button type="submit" className="btn-secondary py-2 text-xs">
                    <Plus className="h-4 w-4" />
                    Add to List
                  </button>
                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={() => void handleSaveSettings()}
                    className="btn-primary py-2 text-xs"
                  >
                    <Save className="h-4 w-4" />
                    {savingSettings ? 'Saving...' : 'Save All Service Changes'}
                  </button>
                </div>
              </form>

              <div className="grid gap-4 md:grid-cols-2">
                {draft.services.map((svc, idx) => (
                  <div key={svc.id} className="card-premium space-y-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <input
                        type="text"
                        value={svc.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            services: prev.services.map((item, i) =>
                              i === idx ? { ...item, title: val } : item
                            ),
                          }));
                        }}
                        className="input-field py-2 font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveService(svc.id)}
                        aria-label={`Remove ${svc.title}`}
                        className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={svc.summary}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          services: prev.services.map((item, i) =>
                            i === idx ? { ...item, summary: val } : item
                          ),
                        }));
                      }}
                      className="input-field resize-none py-2 text-xs"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={svc.isActive}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((prev) => ({
                              ...prev,
                              services: prev.services.map((item, i) =>
                                i === idx ? { ...item, isActive: checked } : item
                              ),
                            }));
                          }}
                          className="rounded border-slate-300 text-clinic-800"
                        />
                        Visible on Public Website
                      </label>
                      <span className="text-slate-400">Icon: {svc.iconName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: CONTACT INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="space-y-4">
              {inquiries.length === 0 ? (
                <div className="card-premium p-12 text-center">
                  <Inbox className="mx-auto h-10 w-10 text-clinic-300" />
                  <p className="mt-3 font-medium text-slate-700">
                    No contact inquiries received yet.
                  </p>
                </div>
              ) : (
                inquiries.map((msg) => (
                  <div key={msg.id} className="card-premium p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-semibold text-clinic-950">{msg.name}</h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              msg.status === 'new'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {msg.mobileNumber} • {msg.subject}
                        </p>
                        <p className="mt-2 text-sm text-slate-700">{msg.message}</p>
                      </div>

                      {msg.status === 'new' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await markContactMessageReviewed(msg.id);
                            setInquiries((prev) =>
                              prev.map((m) =>
                                m.id === msg.id ? { ...m, status: 'reviewed' } : m
                              )
                            );
                          }}
                          className="btn-mint py-2 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Reviewed
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
