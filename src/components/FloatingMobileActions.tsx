import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { buildWhatsAppUrl, sanitizePhoneDigits } from '../lib/timeUtils';

export const FloatingMobileActions: React.FC = () => {
  const { settings } = useClinic();
  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.clinicName}, I would like to ask about an appointment.`
  );

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col gap-2.5 md:hidden"
      aria-label="Quick contact actions"
    >
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white shadow-elevated ring-2 ring-white transition active:scale-95"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp
      </a>
      <a
        href={phoneHref}
        aria-label="Call Sri Sai Homeo Clinic"
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-clinic-900 px-4 text-xs font-semibold text-white shadow-elevated ring-2 ring-white transition active:scale-95"
      >
        <Phone className="h-4 w-4" />
        Call Now
      </a>
    </div>
  );
};
