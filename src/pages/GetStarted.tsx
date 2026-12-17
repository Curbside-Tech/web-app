import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../components/layout/PageShell';
import EmergencyBanner from '../components/EmergencyBanner';
import GlassCard from '../components/GlassCard';
import { AsyncIcon, VideoIcon, CheckCircle, ShieldCheck } from '../components/icons';
import { treatments } from '../data/treatments';
import { resolveBooking } from '../data/booking';
import { usePageMeta } from '../hooks/usePageMeta';

// Everyday descriptions that point people to the right service. Each matches that service's own description.
const visitChooser = [
  { id: 'uti', symptoms: 'Burning, pain or needing to pee often', short: 'UTI check-in' },
  { id: 'uri', symptoms: 'Cold, cough, sore throat or sinus pressure', short: 'Respiratory check-in' },
  { id: 'sti', symptoms: 'Possible STI exposure, symptoms or testing', short: 'STI check-in' },
  { id: 'video-consult', symptoms: 'Something else, or you want to talk it through', short: 'Video visit' },
];

export default function GetStarted() {
  usePageMeta('Services & pricing', 'Choose a service and see the flat fee upfront: UTI, respiratory infection and STI check-ins, video visits and ongoing care.');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'async' | 'video' | 'subscription'>('all');

  const filteredTreatments = treatments.filter((item) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'async') return item.mode === 'async';
    if (selectedFilter === 'video') return item.mode === 'video';
    if (selectedFilter === 'subscription') return item.mode === 'subscription' || item.subscriptionRequired;
    return true;
  });
  // Services you can book right now come before the "Coming soon" ones.
  const isBookable = (id: string) => resolveBooking(id).kind === 'triage';
  const sortedTreatments = [...filteredTreatments].sort((a, b) => Number(isBookable(b.id)) - Number(isBookable(a.id)));
  // On phones each card's "What's included" list starts folded; on wider screens it's always shown.
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="pt-2">
          <EmergencyBanner />
        </div>

        {/* HERO SECTION */}
        <section className="py-14 sm:py-20 text-center">
          <span className="section-eyebrow">Get Started</span>
          <h1 className="mt-4 max-w-3xl mx-auto text-4xl font-extrabold tracking-[-0.025em] text-slate-deep sm:text-6xl">
            Choose a service. <span className="gradient-text">Care in minutes.</span>
          </h1>
          <p className="section-subheading mx-auto max-w-2xl">
            Transparent flat fees, shown before you start. Select your concern to begin your confidential intake.
          </p>

          {/* FILTER TABS */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'all', label: 'All Services' },
              { id: 'async', label: 'Secure Online Visits ($39–$49)' },
              { id: 'video', label: 'Video Consults ($69)' },
              { id: 'subscription', label: 'Ongoing Programs ($49/mo)' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as typeof selectedFilter)}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                  selectedFilter === tab.id
                    ? 'bg-teal-accent text-white shadow-md shadow-teal-accent/25'
                    : 'bg-white/80 text-slate-600 hover:bg-white hover:text-slate-900 border border-slate-200/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* WHICH VISIT DO I NEED? */}
        <section aria-labelledby="which-visit" className="mb-10">
          <GlassCard padding="md">
            <h2 id="which-visit" className="text-lg font-extrabold text-slate-deep">Which visit do I need?</h2>
            <p className="mt-1 text-sm text-slate-600">
              Pick what sounds most like you. A physician reviews every visit and will tell you if you need a different kind of care.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {visitChooser.map((choice) => {
                const service = treatments.find((t) => t.id === choice.id);
                const label = isBookable(choice.id) ? `${choice.short} · ${service?.price ?? ''}` : `${choice.short} · coming soon`;
                return (
                  <li key={choice.id}>
                    <Link
                      to={`/booking?treatment=${choice.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm transition-colors hover:border-teal-accent/40 hover:bg-white"
                    >
                      <span>
                        <span className="block font-bold text-slate-800">{choice.symptoms}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">{label}</span>
                      </span>
                      <span aria-hidden="true" className="text-teal-accent">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </GlassCard>
        </section>

        {/* SERVICES BREAKDOWN GRID */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedTreatments.map((service) => {
            const isVideo = service.mode === 'video';
            const isSub = service.mode === 'subscription' || service.subscriptionRequired;

            return (
              <GlassCard
                key={service.id}
                padding="lg"
                interactive
                accent
                className="flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  {/* Top Badges & Pricing Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          isVideo
                            ? 'bg-sky-100 text-sky-700'
                            : isSub
                            ? 'bg-violet-100 text-violet-700'
                            : 'bg-teal-accent-light text-teal-accent'
                        }`}
                      >
                        {isVideo ? <VideoIcon /> : <AsyncIcon />}
                        {isVideo ? 'Video Visit' : isSub ? 'Subscription' : 'Secure Online Visit'}
                      </span>
                      {service.category && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {service.category}
                        </span>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="whitespace-nowrap text-2xl font-black text-slate-deep tracking-tight">
                        {service.price}
                      </span>
                      <span className="block whitespace-nowrap text-[10px] font-semibold text-slate-400">
                        {service.mode === 'subscription' || service.subscriptionRequired ? 'Billed monthly' : 'Visit fee'}
                      </span>
                    </div>
                  </div>

                  {/* Committed Minutes Badge */}
                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-teal-accent/20 bg-[#e7f6fd] px-3 py-1.5 text-xs font-bold text-teal-accent">
                    <span>⏱</span>
                    <span>{service.durationMinutes || '15 min dedicated physician review'}</span>
                  </div>

                  {/* Title & Description */}
                  <h2 className="mt-4 text-xl font-extrabold text-slate-deep">
                    {service.plainName ?? service.name}
                  </h2>
                  {service.plainName && <p className="mt-1 text-xs font-semibold text-slate-500">{service.name}</p>}
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>

                  {/* What is Offered Details */}
                  {service.details && service.details.length > 0 && (
                    <div className="mt-6 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        className="flex w-full items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 md:hidden"
                        aria-expanded={!!openDetails[service.id]}
                        aria-controls={`included-${service.id}`}
                        onClick={() => setOpenDetails((prev) => ({ ...prev, [service.id]: !prev[service.id] }))}
                      >
                        <span>What&apos;s included ({service.details.length})</span>
                        <svg
                          aria-hidden="true"
                          className={`h-4 w-4 transition-transform ${openDetails[service.id] ? 'rotate-180' : ''}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      <p className="hidden text-[11px] font-bold uppercase tracking-wider text-slate-400 md:block">
                        What is included &amp; offered:
                      </p>
                      <ul
                        id={`included-${service.id}`}
                        className={`mt-3 space-y-2 md:block ${openDetails[service.id] ? '' : 'hidden'}`}
                      >
                        {service.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 leading-normal">
                            <CheckCircle className="h-4 w-4 text-teal-accent shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="mt-8 pt-4 border-t border-slate-100">
                  <Link
                    to={`/booking?treatment=${service.id}`}
                    state={{ treatment: service }}
                    className="btn-primary w-full text-sm font-bold py-3 flex items-center justify-center gap-2"
                  >
                    <span>{resolveBooking(service.id).kind === 'triage' ? `Start ${service.name.split(' ')[0]} check-in` : 'Coming soon'}</span>
                    <span>→</span>
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-slate-400">
                    Your answers go securely into Healthie EMR
                  </p>
                </div>
              </GlassCard>
            );
          })}
        </section>

        {/* COST & TRANSPARENCY GUARANTEE BANNER */}
        <section className="mt-16 grid gap-6 rounded-[2rem] bg-[#e7f5fb] px-6 py-10 sm:px-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-accent">
              <ShieldCheck className="h-4 w-4" />
              Transparent Care Guarantee
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-deep sm:text-3xl">
              Zero surprise billing. Zero insurance runarounds.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Unlike traditional clinics that send unexpected hospital facility fees months later, Curbside Health is 100% flat fee. You know the exact cost before answering a single question. The fee covers your visit only; any prescription is paid for separately at your pharmacy. Eligible for HSA/FSA reimbursement.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/60">
            <h3 className="font-bold text-sm text-slate-800">What happens next?</h3>
            <ol className="mt-3 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-accent-light font-bold text-teal-accent">1</span>
                <span>Complete the clinical questionnaire in 5 minutes</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-accent-light font-bold text-teal-accent">2</span>
                <span>Share your details securely, and get an email when your doctor replies</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-accent-light font-bold text-teal-accent">3</span>
                <span>Doctor reviews your case and sends Rx to your pharmacy</span>
              </li>
            </ol>
            <Link to="/how-it-works" className="mt-4 inline-block text-xs font-bold text-teal-accent hover:underline">
              Review our complete clinical process →
            </Link>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
