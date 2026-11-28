import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck, Info, Search } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { ServiceIcon } from '../components/ServiceIcon';
import { useClinic } from '../context/ClinicContext';

export const ServicesPage: React.FC = () => {
  const { settings } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');

  const activeServices = useMemo(
    () => settings.services.filter((s) => s.isActive),
    [settings.services]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeServices;
    return activeServices.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.focusAreas.some((area) => area.toLowerCase().includes(q))
    );
  }, [activeServices, searchQuery]);

  return (
    <>
      <PageMeta
        title={`Our Services | ${settings.clinicName}`}
        description="Explore personalized homeopathic consultation categories at Sri Sai Homeo Clinic including General Consultation, Skin & Hair Care, Allergy Care, Respiratory, Digestive, Joint, Women's & Children's Health."
      />

      {/* Header */}
      <section className="border-b border-emerald-100 bg-gradient-to-b from-mint-soft to-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3.5 py-1 text-xs font-semibold text-clinic-800">
                Consultation Categories
              </span>
              <h1 className="mt-4 font-display text-3xl font-semibold text-clinic-950 sm:text-5xl">
                Our Homeopathic Services
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Each category represents an individualized homeopathic consultation focus.
                Care plans are tailored to your overall health context during an in-person
                visit.
              </p>
            </div>

            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search consultation categories..."
                aria-label="Search consultation categories"
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-white/90 p-4 text-xs leading-relaxed text-slate-600 shadow-sm sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-clinic-700" />
            <p>
              <strong>Medical Notice:</strong> The areas listed below are homeopathic
              consultation categories aimed at supportive care and patient wellness.
              Outcomes vary by individual, and no guaranteed cures are claimed.
            </p>
          </div>
        </div>
      </section>

      {/* Service Grid */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredServices.length === 0 ? (
            <div className="card-premium p-10 text-center">
              <p className="text-base font-medium text-slate-700">
                No consultation categories matched “{searchQuery}”.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn-secondary mt-4"
              >
                Show All Categories
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service, index) => (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className="card-premium flex flex-col justify-between p-6 hover:-translate-y-1 hover:border-clinic-300 hover:shadow-elevated"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-clinic-800 ring-1 ring-mint-border">
                        <ServiceIcon name={service.iconName} className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-clinic-50 px-3 py-1 text-[11px] font-semibold text-clinic-700">
                        Consultation
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-xl font-semibold text-clinic-950">
                      {service.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {service.summary}
                    </p>

                    {service.focusAreas.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-emerald-50 pt-4">
                        {service.focusAreas.map((area) => (
                          <li
                            key={area}
                            className="flex items-center gap-2 text-xs font-medium text-slate-700"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-clinic-500" />
                            {area}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-2">
                    <Link
                      to={`/book?service=${encodeURIComponent(service.title)}`}
                      className="btn-primary w-full justify-between px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <span>Book Consultation</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}

          {/* CTA Banner */}
          <div className="mt-14 rounded-3xl bg-clinic-950 p-8 text-white shadow-elevated sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                  Unsure Which Consultation Category to Select?
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
                  Choose “General Homeopathic Consultation” when submitting your
                  appointment request and share a brief note if you wish.
                </p>
              </div>
              <Link
                to="/book"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-clinic-950 transition hover:bg-emerald-400"
              >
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
