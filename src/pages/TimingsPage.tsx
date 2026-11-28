import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, CalendarCheck, Clock, Phone, Sun, Sunset } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { useClinic } from '../context/ClinicContext';
import {
  formatSessionRange,
  getLiveClinicStatus,
  hasAnyConfiguredTiming,
  sanitizePhoneDigits,
} from '../lib/timeUtils';

export const TimingsPage: React.FC = () => {
  const { settings } = useClinic();
  const liveStatus = getLiveClinicStatus(settings.timings);
  const anyConfigured = hasAnyConfiguredTiming(settings.timings);
  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;

  return (
    <>
      <PageMeta
        title={`Clinic Timings | ${settings.clinicName}`}
        description={`View weekly Monday to Sunday consultation hours, morning and evening sessions, and live open/closed status for ${settings.clinicName}.`}
      />

      <section className="border-b border-emerald-100 bg-gradient-to-b from-mint-soft to-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3.5 py-1 text-xs font-semibold text-clinic-800">
                <Clock className="h-3.5 w-3.5" />
                Weekly Consultation Hours
              </span>
              <h1 className="mt-4 font-display text-3xl font-semibold text-clinic-950 sm:text-5xl">
                Clinic Timings &amp; Schedule
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Monday through Sunday morning and evening consultation sessions (IST).
                Timings are maintained directly by the clinic administrator.
              </p>
            </div>

            {/* Live Status Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-2xl border p-5 shadow-card md:min-w-[290px] ${
                liveStatus.state === 'open'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : liveStatus.state === 'closed'
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-3 w-3 rounded-full ${
                    liveStatus.state === 'open'
                      ? 'animate-pulse bg-emerald-500'
                      : liveStatus.state === 'closed'
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                  }`}
                />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Current Status ({liveStatus.todayDay})
                </span>
              </div>
              <p className="mt-2 font-display text-xl font-semibold">{liveStatus.label}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-85">{liveStatus.detail}</p>
            </motion.div>
          </div>

          {!anyConfigured && (
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  Clinic hours have not been published in the Admin Dashboard yet.
                </p>
                <p className="mt-1 text-xs sm:text-sm">
                  To ensure accuracy, we never display assumed hours. Clinic owners can
                  set Monday–Sunday morning and evening hours in the{' '}
                  <Link to="/admin" className="font-semibold underline">
                    Admin Dashboard
                  </Link>
                  , or patients may call{' '}
                  <a href={phoneHref} className="font-semibold underline">
                    {settings.phone}
                  </a>{' '}
                  to verify today’s schedule.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="card-premium overflow-hidden">
            <div className="hidden grid-cols-12 border-b border-emerald-100 bg-mint-soft/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-clinic-900 sm:grid">
              <div className="col-span-3">Day</div>
              <div className="col-span-4">Morning Session</div>
              <div className="col-span-4">Evening Session</div>
              <div className="col-span-1 text-right">Status</div>
            </div>

            <div className="divide-y divide-emerald-50">
              {settings.timings.map((item) => {
                const isToday = item.day === liveStatus.todayDay;
                const morningConfigured = Boolean(item.morningOpen && item.morningClose);
                const eveningConfigured = Boolean(item.eveningOpen && item.eveningClose);

                return (
                  <div
                    key={item.day}
                    className={`grid items-center gap-3 px-6 py-4 transition sm:grid-cols-12 ${
                      isToday ? 'bg-clinic-50/70' : 'hover:bg-mint-soft/30'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 sm:col-span-3">
                      <span className="font-semibold text-clinic-950">{item.day}</span>
                      {isToday && (
                        <span className="rounded-full bg-clinic-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                          Today
                        </span>
                      )}
                    </div>

                    {item.isClosed ? (
                      <div className="sm:col-span-8">
                        <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                          Closed
                        </span>
                        {item.notes && (
                          <span className="ml-3 text-xs text-slate-500">{item.notes}</span>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-4">
                          <Sun className="h-4 w-4 shrink-0 text-amber-500" />
                          <span>
                            {morningConfigured
                              ? formatSessionRange(item.morningOpen, item.morningClose)
                              : 'Not set yet'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-4">
                          <Sunset className="h-4 w-4 shrink-0 text-clinic-700" />
                          <span>
                            {eveningConfigured
                              ? formatSessionRange(item.eveningOpen, item.eveningClose)
                              : 'Not set yet'}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="sm:col-span-1 sm:text-right">
                      {item.isClosed ? (
                        <span className="text-xs font-semibold text-red-600">Closed</span>
                      ) : morningConfigured || eveningConfigured ? (
                        <span className="text-xs font-semibold text-emerald-700">Open</span>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">Pending</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-mint-soft/60 p-6">
            <div>
              <h2 className="font-sans text-base font-semibold text-clinic-950">
                Plan Your Visit Ahead
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Submit an appointment request online or call us to check same-day
                availability.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={phoneHref} className="btn-secondary">
                <Phone className="h-4 w-4 text-clinic-700" />
                {settings.phone}
              </a>
              <Link to="/book" className="btn-primary">
                <CalendarCheck className="h-4 w-4" />
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
