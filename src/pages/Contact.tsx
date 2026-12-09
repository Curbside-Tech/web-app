import PageShell from '../components/layout/PageShell';
import GlassCard from '../components/GlassCard';
import { AlertTriangle, ShieldCheck } from '../components/icons';
import { healthie } from '../config/healthie';
import { usePageMeta } from '../hooks/usePageMeta';

// No backend: every route goes somewhere a person actually reads. Anything about care
// goes to the Healthie portal, where clinicians reply; email is for everything else.
const contactRoutes = [
  {
    title: 'Questions about a visit or your care',
    description:
      'Message your care team securely in your patient portal. Your clinician replies there and you get an email notification.',
    action: 'Sign in to your patient portal',
    href: healthie.portalSignInUrl,
  },
  {
    title: 'Patient concern or feedback',
    description: 'Tell us what went well or what we should improve. Our clinical leadership team reads every message.',
    action: 'Email feedback@curbsidehealth.com',
    href: 'mailto:feedback@curbsidehealth.com?subject=Patient%20feedback',
  },
  {
    title: 'Billing, receipts or general support',
    description: 'Questions about payments, receipts or using our website.',
    action: 'Email support@curbsidehealth.com',
    href: 'mailto:support@curbsidehealth.com?subject=Support%20request',
  },
];

export default function Contact() {
  usePageMeta('Contact us', 'Questions or feedback for Curbside Health? Find the right way to reach our team. For emergencies, call 911.');

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {/* HEADER */}
        <div className="text-center">
          <span className="section-eyebrow">We&apos;re Listening</span>
          <h1 className="section-heading">Patient Feedback &amp; Concerns</h1>
          <p className="section-subheading mx-auto max-w-2xl">
            Curbside Health is physician-founded. We value your voice and review all patient feedback, suggestions, and clinical concerns directly.
          </p>
        </div>

        {/* EMERGENCY BANNER WARNING */}
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Medical Emergency Notice:</strong> These channels are not monitored for real-time medical emergencies or acute clinical questions. If you are experiencing chest pain, difficulty breathing, severe bleeding, or any medical emergency, please call <strong>911</strong> or visit the nearest emergency department immediately.
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          {/* SIDE INFORMATION (2 COLS) */}
          <div className="space-y-5 lg:col-span-2">
            <GlassCard padding="md" className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-accent/10 text-teal-accent">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-slate-800">Direct Physician Review</h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Unlike giant healthcare corporations with offshore ticket queues, patient concerns and feedback at Curbside are reviewed by our clinical leadership team to continuously improve patient care.
              </p>
            </GlassCard>

            <GlassCard padding="md" className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Response Commitment</h3>
              <p className="text-sm font-semibold text-slate-800">Within 1 Business Day</p>
              <p className="text-xs text-slate-500">
                If you request a follow-up response, a care coordinator or clinician will reply directly to your email or phone.
              </p>
            </GlassCard>

            <GlassCard padding="md" className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Direct Support Email</h3>
              <a
                href="mailto:feedback@curbsidehealth.com"
                className="block text-sm font-bold text-teal-accent hover:underline"
              >
                feedback@curbsidehealth.com
              </a>
              <p className="text-xs text-slate-500">
                For general support: <a href="mailto:support@curbsidehealth.com" className="text-teal-accent hover:underline">support@curbsidehealth.com</a>
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Hours: Monday – Friday, 9:00 AM – 6:00 PM ET
              </p>
            </GlassCard>
          </div>

          {/* HOW TO REACH US (3 COLS) */}
          <GlassCard padding="lg" className="lg:col-span-3">
            <h2 className="text-lg font-bold text-slate-deep">How to reach us</h2>
            <div className="mt-5 space-y-3">
              {contactRoutes.map((route) => (
                <a
                  key={route.title}
                  href={route.href}
                  className="block rounded-xl border border-slate-200 bg-white/60 p-4 transition-all hover:border-teal-accent hover:bg-white"
                >
                  <p className="text-sm font-bold text-slate-800">{route.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{route.description}</p>
                  <span className="mt-2 inline-block text-xs font-bold text-teal-accent">{route.action} →</span>
                </a>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-xs leading-relaxed text-slate-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-accent" />
              <p>
                <strong>Please don&apos;t include health details in email.</strong> Email isn&apos;t a secure channel for
                medical information. For anything about your symptoms, treatment or a visit, message your care team in
                the patient portal.
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    </PageShell>
  );
}
