import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, MessageCircle, Navigation, Phone, Shield } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { buildWhatsAppUrl, sanitizePhoneDigits } from '../lib/timeUtils';
import { ClinicLogo } from './ClinicLogo';

export const Footer: React.FC = () => {
  const { settings } = useClinic();
  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.clinicName}, I would like to inquire about a consultation.`
  );

  return (
    <footer className="border-t border-emerald-100 bg-clinic-950 text-emerald-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <ClinicLogo clinicName={settings.clinicName} light />
            <p className="text-sm leading-relaxed text-emerald-100/80">
              {settings.tagline} Dedicated to attentive listening, individualized
              homeopathic consultations, and patient-centered care.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={phoneHref}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-300" />
                Call Clinic
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-emerald-300">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition hover:text-white">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/book" className="transition hover:text-white">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/timings" className="transition hover:text-white">
                  Clinic Timings
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Contact */}
          <div>
            <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-emerald-300">
              Visit & Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-emerald-100/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-emerald-300" />
                <a href={phoneHref} className="hover:text-white">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-emerald-300" />
                <Link to="/timings" className="underline decoration-emerald-400/50 hover:text-white">
                  View Weekly Schedule
                </Link>
              </li>
              <li>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-emerald-300 transition hover:text-white"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Open in Google Maps
                </a>
              </li>
            </ul>
          </div>

          {/* Patient Notice & Admin */}
          <div className="space-y-4">
            <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-emerald-300">
              Patient Information
            </h3>
            <p className="text-xs leading-relaxed text-emerald-100/75">
              Appointment requests submitted online are confirmed only after review and
              approval by the clinic team. We respect your privacy and collect only essential
              booking details.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-700/80 bg-clinic-900/70 px-3.5 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-500 hover:text-white"
            >
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Clinic Admin Dashboard
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-emerald-900/80 pt-6 text-xs text-emerald-200/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.clinicName}. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            Consultation categories are supportive homeopathic services and do not imply guaranteed cures.
          </p>
        </div>
      </div>
    </footer>
  );
};
