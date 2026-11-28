import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  HeartHandshake,
  Leaf,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { ClinicLogo } from '../components/ClinicLogo';
import { MapSection } from '../components/MapSection';
import { HolisticCareIllustration } from '../components/MedicalIllustration';
import { PageMeta } from '../components/PageMeta';
import { ServiceIcon } from '../components/ServiceIcon';
import { useClinic } from '../context/ClinicContext';
import { getLiveClinicStatus, sanitizePhoneDigits } from '../lib/timeUtils';

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45 },
};

export const HomePage: React.FC = () => {
  const { settings } = useClinic();
  const liveStatus = getLiveClinicStatus(settings.timings);
  const phoneHref = `tel:+${sanitizePhoneDigits(settings.phone)}`;
  const activeServices = settings.services.filter((s) => s.isActive);

  return (
    <>
      <PageMeta
        title={`${settings.clinicName} | Personalized Homeopathic Consultation in Hyderabad`}
        description="Your Health, Our Priority. Personalized Homeopathic Consultation and Patient Care at Sri Sai Homeo Clinic, Hastinapuram, Hyderabad."
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-clinic-950 text-white">
        <div className="absolute inset-0">
          <img
            src="/images/clinic-hero.jpg"
            alt="Sri Sai Homeo Clinic serene consultation interior"
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-clinic-950 via-clinic-950/90 to-clinic-900/70" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7"
            >
              <div className="mb-6 inline-flex rounded-2xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-md">
                <ClinicLogo clinicName={settings.clinicName} light />
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      liveStatus.state === 'open'
                        ? 'bg-emerald-400'
                        : liveStatus.state === 'closed'
                          ? 'bg-amber-300'
                          : 'bg-emerald-200'
                    }`}
                  />
                  {liveStatus.label}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-emerald-100">
                  <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                  Hastinapuram, Hyderabad
                </span>
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Your Health, Our Priority
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-emerald-100/90 sm:text-xl">
                {settings.tagline}
              </p>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-clinic-950 shadow-elevated transition hover:bg-emerald-400 active:scale-[0.99]"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book an Appointment
                </Link>
                <a
                  href={phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Phone className="h-4 w-4 text-emerald-300" />
                  Call Now
                </a>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-clinic-900/70 px-6 py-3.5 text-sm font-semibold text-emerald-100 backdrop-blur transition hover:bg-clinic-800"
                >
                  <Navigation className="h-4 w-4 text-emerald-300" />
                  Get Directions
                </a>
              </div>

              <p className="mt-5 text-xs text-emerald-200/80">
                Appointments are confirmed after review by the clinic team • Phone:{' '}
                <a href={phoneHref} className="font-semibold text-white underline">
                  {settings.phone}
                </a>
              </p>
            </motion.div>

            {/* Hero Visual Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-3 shadow-elevated backdrop-blur-md">
                <img
                  src="/images/clinic-hero.jpg"
                  alt="Consultation room at Sri Sai Homeo Clinic"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-clinic-950/75 p-4 text-xs text-emerald-100">
                  <div>
                    <p className="font-semibold text-emerald-300">Clinic Location</p>
                    <p className="mt-1 line-clamp-2 leading-relaxed text-emerald-50/90">
                      Sagar Rd, Hastinapuram, Hyderabad
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-300">Direct Booking</p>
                    <p className="mt-1 leading-relaxed text-emerald-50/90">
                      Request slot online &amp; notify via WhatsApp
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Clinic Introduction & Patient Care Approach */}
      <section className="bg-gradient-to-b from-mint-soft/70 to-white py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div {...fadeUp} className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3.5 py-1 text-xs font-semibold text-clinic-800">
                <Leaf className="h-3.5 w-3.5" />
                Patient-Centered Homeopathy
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold text-clinic-950 sm:text-4xl">
                Thoughtful Listening &amp; Individualized Care
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                At {settings.clinicName}, every consultation is built around unhurried
                listening and individualized evaluation. Rather than rushing through
                appointments, we take time to understand each patient’s everyday comfort,
                sensitivities, and wellness goals.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="card-premium p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-100 text-clinic-800">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-sans text-base font-semibold text-clinic-950">
                    Personalized Consultations
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Respectful, one-on-one consultations tailored to children, adults,
                    and senior family members.
                  </p>
                </div>

                <div className="card-premium p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-100 text-clinic-800">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-sans text-base font-semibold text-clinic-950">
                    Privacy &amp; Transparency
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    We collect only essential appointment details online and confirm slots
                    directly through our clinic desk.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/about" className="btn-secondary">
                  Learn About Our Clinic
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/timings" className="btn-mint">
                  <Clock className="h-4 w-4" />
                  Check Clinic Timings
                </Link>
              </div>
            </motion.div>

            <motion.div {...fadeUp} className="lg:col-span-6">
              <div className="card-premium overflow-hidden bg-mint-soft/40 p-4 sm:p-6">
                <HolisticCareIllustration className="w-full rounded-2xl" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Consultation Categories Preview */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-clinic-700">
                Consultation Categories
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-clinic-950 sm:text-4xl">
                Areas of Homeopathic Support
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Explore our consultation categories below. Services represent structured
                homeopathic consultation focus areas and supportive care, not guaranteed
                cures.
              </p>
            </div>
            <Link to="/services" className="btn-secondary shrink-0">
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {activeServices.slice(0, 8).map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                className="card-premium group flex flex-col justify-between p-6 hover:-translate-y-1 hover:border-clinic-300 hover:shadow-elevated"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-clinic-800 ring-1 ring-mint-border transition-colors group-hover:bg-clinic-800 group-hover:text-white">
                    <ServiceIcon name={service.iconName} className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-sans text-base font-semibold text-clinic-950">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.summary}
                  </p>
                </div>

                <Link
                  to={`/book?service=${encodeURIComponent(service.title)}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-clinic-800 transition group-hover:text-clinic-950"
                >
                  Request Consultation
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctor & Booking Callout */}
      <section className="bg-mint-soft/70 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card-premium grid items-center gap-8 overflow-hidden bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="flex items-center gap-5 lg:col-span-7">
              <img
                src={settings.doctor.photoUrl || '/images/doctor-placeholder.jpg'}
                alt={settings.doctor.name || 'Clinic Physician Profile Placeholder'}
                className="h-24 w-24 shrink-0 rounded-2xl border border-emerald-100 object-cover sm:h-28 sm:w-28"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3 py-1 text-xs font-semibold text-clinic-800">
                  <UserCheck className="h-3.5 w-3.5" />
                  Consulting Physician
                </span>
                <h2 className="mt-2 font-display text-2xl font-semibold text-clinic-950">
                  {settings.doctor.name || 'Clinic Physician Profile'}
                </h2>
                <p className="mt-1 text-sm font-medium text-clinic-700">
                  {settings.doctor.qualifications ||
                    'Qualifications & experience can be updated in the Admin Dashboard'}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {settings.doctor.background ||
                    'Dedicated to careful case-taking, respectful patient communication, and personalized homeopathic care.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <Link to="/about" className="btn-secondary">
                About the Clinic
              </Link>
              <Link to="/book" className="btn-primary">
                <CalendarCheck className="h-4 w-4" />
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Google Maps Section */}
      <MapSection />
    </>
  );
};
