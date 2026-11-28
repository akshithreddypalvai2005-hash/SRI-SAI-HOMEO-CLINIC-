import React from 'react';
import { ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { sanitizePhoneDigits } from '../lib/timeUtils';

export const MapSection: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { settings } = useClinic();
  const embedQuery = encodeURIComponent(`${settings.clinicName}, ${settings.address}`);
  const embedSrc = `https://maps.google.com/maps?q=${embedQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;

  return (
    <section className={compact ? 'py-10' : 'py-14 sm:py-20'}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card-premium overflow-hidden">
          <div className="grid lg:grid-cols-12">
            {/* Map Frame */}
            <div className="relative min-h-[300px] bg-mint-soft lg:col-span-7 lg:min-h-[390px]">
              <iframe
                title={`${settings.clinicName} Location Map`}
                src={embedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[300px] w-full border-0 lg:min-h-[390px]"
                allowFullScreen
              />
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-clinic-900 shadow-card backdrop-blur transition hover:bg-clinic-50"
              >
                <ExternalLink className="h-3.5 w-3.5 text-clinic-700" />
                Open Full Map
              </a>
            </div>

            {/* Address & Directions Card */}
            <div className="flex flex-col justify-between bg-gradient-to-br from-white to-mint-soft/70 p-6 sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3 py-1 text-xs font-semibold text-clinic-800">
                  <MapPin className="h-3.5 w-3.5" />
                  Clinic Location
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-clinic-950 sm:text-3xl">
                  Visit {settings.clinicName}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Conveniently situated along Sagar Road in Hastinapuram, Hyderabad. Tap
                  below for turn-by-turn mobile GPS directions.
                </p>

                <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-clinic-700">
                    Clinic Address
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full justify-center py-3.5 text-sm"
                >
                  <Navigation className="h-4 w-4" />
                  GET DIRECTIONS
                </a>
                <a
                  href={phoneHref}
                  className="btn-secondary w-full justify-center py-3 text-sm"
                >
                  <Phone className="h-4 w-4 text-clinic-700" />
                  Call {settings.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
