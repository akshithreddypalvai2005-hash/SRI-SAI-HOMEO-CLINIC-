import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  FileEdit,
  HeartHandshake,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { useClinic } from '../context/ClinicContext';

export const AboutPage: React.FC = () => {
  const { settings } = useClinic();
  const { doctor } = settings;

  const hasCustomDoctorInfo =
    Boolean(doctor.name.trim()) ||
    Boolean(doctor.qualifications.trim()) ||
    Boolean(doctor.experience.trim()) ||
    Boolean(doctor.background.trim());

  return (
    <>
      <PageMeta
        title={`About Us | ${settings.clinicName}`}
        description={`Learn about ${settings.clinicName} in Hastinapuram, Hyderabad, our consulting physician, and our patient-centered homeopathic approach.`}
      />

      {/* Page Header */}
      <section className="border-b border-emerald-100 bg-gradient-to-b from-mint-soft to-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3.5 py-1 text-xs font-semibold text-clinic-800">
              About Our Clinic
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold text-clinic-950 sm:text-5xl">
              Compassionate Homeopathic Care for Every Generation
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Located in Hastinapuram, Hyderabad, {settings.clinicName} provides
              personalized homeopathic consultations rooted in attentive listening,
              individualized remedy selection, and transparent patient guidance.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Doctor Profile Section */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card-premium overflow-hidden p-6 sm:p-10">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-mint-soft p-3">
                  <img
                    src={doctor.photoUrl || '/images/doctor-placeholder.jpg'}
                    alt={doctor.name || 'Doctor profile photograph placeholder'}
                    className="aspect-square w-full rounded-2xl object-cover"
                  />
                  {!doctor.photoUrl && (
                    <span className="mt-3 block text-center text-xs font-medium text-clinic-800">
                      Doctor Photograph Placeholder — Editable in Admin
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-6 lg:col-span-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-50 px-3 py-1 text-xs font-semibold text-clinic-800 ring-1 ring-clinic-200">
                      <UserRound className="h-3.5 w-3.5" />
                      Consulting Doctor Profile
                    </span>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-clinic-950">
                      {doctor.name.trim() || 'Doctor Name (Editable Field)'}
                    </h2>
                    <p className="mt-1.5 text-base font-medium text-clinic-700">
                      {doctor.qualifications.trim() ||
                        'Qualifications (Editable via Admin Dashboard)'}
                    </p>
                  </div>

                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-mint-soft px-3.5 py-2 text-xs font-semibold text-clinic-900 transition hover:bg-clinic-100"
                  >
                    <FileEdit className="h-3.5 w-3.5" />
                    Edit Doctor Details
                  </Link>
                </div>

                {!hasCustomDoctorInfo && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
                    Doctor name, qualifications, experience, and professional background are
                    managed directly by the clinic owner in the{' '}
                    <Link to="/admin" className="font-semibold underline">
                      Admin Dashboard
                    </Link>
                    . Placeholder text is shown until updated.
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-100 bg-mint-soft/50 p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-clinic-800">
                      <Award className="h-4 w-4 text-clinic-700" />
                      Clinical Experience
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {doctor.experience.trim() ||
                        'Experience details can be added by the clinic administrator.'}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-100 bg-mint-soft/50 p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-clinic-800">
                      <HeartHandshake className="h-4 w-4 text-clinic-700" />
                      Consultation Approach
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      Individualized homeopathic case-taking focused on patient comfort,
                      clear communication, and respectful follow-up.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-sans text-base font-semibold text-clinic-950">
                    Professional Background
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {doctor.background.trim() ||
                      'Professional biography and areas of clinical interest can be updated anytime from the secure Admin Dashboard without touching any code.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clinic Photographs & Environment */}
      <section className="bg-mint-soft/60 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-clinic-700">
              Our Environment
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-clinic-950">
              Calm, Hygienic &amp; Welcoming Clinic Space
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Visual previews representing a calm homeopathic consultation setting and
              carefully maintained remedy dispensing practices.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="card-premium overflow-hidden">
              <img
                src="/images/clinic-hero.jpg"
                alt="Sri Sai Homeo Clinic consultation room preview"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-5">
                <h3 className="font-sans text-base font-semibold text-clinic-950">
                  Private Consultation Room
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Designed for calm, unhurried conversations where patients can share
                  their concerns comfortably.
                </p>
              </div>
            </div>

            <div className="card-premium overflow-hidden">
              <img
                src="/images/homeo-remedies.jpg"
                alt="Homeopathic remedy vials and botanical preparations"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-5">
                <h3 className="font-sans text-base font-semibold text-clinic-950">
                  Dedicated Homeopathic Dispensary
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Cleanly organized homeopathic dilutions and globules prepared for
                  individualized patient prescriptions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Patient-Focused Care Principles */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {[
              {
                icon: HeartHandshake,
                title: 'Respectful Case Evaluation',
                text: 'We listen attentively to each patient’s history, daily routine, and sensitivities before suggesting an individualized homeopathic plan.',
              },
              {
                icon: ShieldCheck,
                title: 'Patient Privacy First',
                text: 'Online booking collects only essential scheduling details. Sensitive health details are discussed privately during your consultation.',
              },
              {
                icon: CheckCircle2,
                title: 'Clear Appointment Approval',
                text: 'Every online booking request is personally reviewed by our clinic staff so wait times are minimized and confirmed accurately.',
              },
            ].map((item) => (
              <div key={item.title} className="card-premium p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-clinic-100 text-clinic-800">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-sans text-lg font-semibold text-clinic-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link to="/book" className="btn-primary">
              <CalendarCheck className="h-4 w-4" />
              Request an Appointment
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
