import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck, Menu, Phone, Shield, X } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { getLiveClinicStatus, sanitizePhoneDigits } from '../lib/timeUtils';
import { ClinicLogo } from './ClinicLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Our Services' },
  { to: '/timings', label: 'Clinic Timings' },
  { to: '/contact', label: 'Contact Us' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useClinic();
  const location = useLocation();
  const liveStatus = getLiveClinicStatus(settings.timings);

  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/90 backdrop-blur-md">
      {/* Subtle top utility bar */}
      <div className="hidden border-b border-emerald-100/70 bg-clinic-950 text-xs text-emerald-50 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  liveStatus.state === 'open'
                    ? 'bg-emerald-400'
                    : liveStatus.state === 'closed'
                      ? 'bg-amber-300'
                      : 'bg-emerald-200/70'
                }`}
              />
              {liveStatus.label}
            </span>
            <span className="text-emerald-300/60">|</span>
            <span className="truncate text-emerald-100/90">
              Hastinapuram, Hyderabad • Telangana 500079
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-1.5 font-medium text-emerald-100 transition hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-300" />
              {settings.phone}
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-emerald-200/80 transition hover:text-white"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <Link to="/" onClick={() => setMobileOpen(false)} className="focus:outline-none">
          <ClinicLogo clinicName={settings.clinicName} />
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-clinic-50 text-clinic-900 font-semibold'
                    : 'text-slate-600 hover:bg-mint-soft hover:text-clinic-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={phoneHref}
            className="inline-flex items-center gap-1.5 rounded-xl border border-clinic-200 px-3.5 py-2.5 text-sm font-semibold text-clinic-900 transition hover:bg-clinic-50"
          >
            <Phone className="h-4 w-4 text-clinic-700" />
            Call
          </a>
          <Link to="/book" className="btn-primary py-2.5">
            <CalendarCheck className="h-4 w-4" />
            Book Appointment
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 rounded-xl bg-clinic-800 px-3 py-2 text-xs font-semibold text-white shadow-sm"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Book
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-mint-soft text-clinic-900 transition hover:bg-clinic-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-emerald-100 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? 'bg-clinic-50 font-semibold text-clinic-900'
                        : 'text-slate-700 hover:bg-mint-soft'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-clinic-800 px-4 py-3 text-sm font-semibold text-white"
              >
                <CalendarCheck className="h-4 w-4" />
                Book Appointment
              </Link>

              <div className="mt-3 flex items-center justify-between border-t border-emerald-100 pt-3 text-xs text-slate-500">
                <span>{liveStatus.label}</span>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1 font-medium text-clinic-800"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin Portal
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
