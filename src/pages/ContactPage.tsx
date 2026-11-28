import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import { MapSection } from '../components/MapSection';
import { PageMeta } from '../components/PageMeta';
import { useClinic } from '../context/ClinicContext';
import { createContactMessage } from '../lib/clinicService';
import { loadSavedPatientProfile, savePatientProfile } from '../lib/patientMemory';
import {
  buildWhatsAppUrl,
  getLiveClinicStatus,
  sanitizePhoneDigits,
} from '../lib/timeUtils';

export const ContactPage: React.FC = () => {
  const { settings } = useClinic();
  const liveStatus = getLiveClinicStatus(settings.timings);

  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  // Prefill contact details if the visitor has previously entered them
  useEffect(() => {
    const saved = loadSavedPatientProfile();
    if (saved) {
      if (saved.fullName) setName(saved.fullName);
      if (saved.mobileNumber) setMobileNumber(saved.mobileNumber);
    }
  }, []);

  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;
  const whatsappDirectUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.clinicName}, I have a question regarding consultation.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (sanitizePhoneDigits(mobileNumber).length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter a short message.');
      return;
    }

    setSubmitting(true);
    try {
      const existing = loadSavedPatientProfile();
      savePatientProfile({
        fullName: name.trim(),
        mobileNumber: mobileNumber.trim(),
        age: existing?.age || '',
        gender: existing?.gender || 'Prefer not to say',
        consultationType: existing?.consultationType,
      });

      await createContactMessage({
        name: name.trim(),
        mobileNumber: mobileNumber.trim(),
        subject: subject.trim() || 'General Inquiry',
        message: message.trim(),
      });

      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      console.error('Contact form submission failed:', err);
      setError('Could not send your message right now. Please call or WhatsApp us.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title={`Contact Us | ${settings.clinicName}`}
        description={`Contact ${settings.clinicName} in Hastinapuram, Hyderabad. Call ${settings.phone}, message on WhatsApp, or get Google Maps directions.`}
      />

      <section className="border-b border-emerald-100 bg-gradient-to-b from-mint-soft to-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3.5 py-1 text-xs font-semibold text-clinic-800">
              Get In Touch
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold text-clinic-950 sm:text-5xl">
              Contact {settings.clinicName}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Reach out by phone, WhatsApp, or send a quick inquiry below. For booking a
              consultation slot, please use our dedicated{' '}
              <Link to="/book" className="font-semibold text-clinic-800 underline">
                Appointment Booking
              </Link>{' '}
              page.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Contact Info Cards */}
            <div className="space-y-5 lg:col-span-5">
              <div className="card-premium p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-clinic-100 text-clinic-800">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-clinic-700">
                      Telephone
                    </p>
                    <a
                      href={phoneHref}
                      className="mt-1 block text-lg font-semibold text-clinic-950 hover:text-clinic-700"
                    >
                      {settings.phone}
                    </a>
                    <p className="mt-1 text-xs text-slate-500">
                      Tap to call the clinic desk directly.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card-premium p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-clinic-700">
                      WhatsApp Desk
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      Message us on WhatsApp for clinic inquiries and appointment
                      coordination.
                    </p>
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              <div className="card-premium p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-clinic-100 text-clinic-800">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-clinic-700">
                      Clinic Address
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">
                      {settings.address}
                    </p>
                    <a
                      href={settings.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-clinic-800 hover:underline"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      GET DIRECTIONS ON GOOGLE MAPS
                    </a>
                  </div>
                </div>
              </div>

              <div className="card-premium p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-clinic-100 text-clinic-800">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-clinic-700">
                      Opening Hours
                    </p>
                    <p className="mt-1 text-sm font-semibold text-clinic-950">
                      {liveStatus.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{liveStatus.detail}</p>
                    <Link
                      to="/timings"
                      className="mt-2 inline-block text-xs font-semibold text-clinic-800 underline"
                    >
                      View full Monday–Sunday schedule
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="card-premium p-6 sm:p-8">
                <h2 className="font-display text-2xl font-semibold text-clinic-950">
                  Send Us a Message
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Have a question about clinic directions, consultation categories, or
                  timings? Leave a note below.
                </p>

                {sent ? (
                  <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-mint-soft p-6">
                    <div className="flex items-center gap-3 text-clinic-900">
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                      <h3 className="font-sans text-lg font-semibold">
                        Inquiry Received
                      </h3>
                    </div>
                    <p className="text-sm text-slate-700">
                      Thank you for reaching out. Our clinic desk will review your message
                      and get back to you soon.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="btn-secondary"
                      >
                        Send Another Message
                      </button>
                      <a
                        href={whatsappDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Message on WhatsApp
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                    {error && (
                      <div
                        role="alert"
                        className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contactName"
                          className="mb-1.5 block text-sm font-semibold text-clinic-950"
                        >
                          Your Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="contactName"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contactPhone"
                          className="mb-1.5 block text-sm font-semibold text-clinic-950"
                        >
                          Mobile Number <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="contactPhone"
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="input-field"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contactSubject"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Subject <span className="text-xs font-normal text-slate-400">(Optional)</span>
                      </label>
                      <input
                        id="contactSubject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g. Clinic timing inquiry / Consultation question"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contactMessage"
                        className="mb-1.5 block text-sm font-semibold text-clinic-950"
                      >
                        Message <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="contactMessage"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your question here (please avoid sharing sensitive medical documents)"
                        className="input-field resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full py-3.5"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? 'Sending Message...' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <MapSection compact />
    </>
  );
};
