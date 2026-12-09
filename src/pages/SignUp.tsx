import { Link } from 'react-router-dom';
import AuthExperience from '../components/layout/AuthExperience';
import EmergencyBanner from '../components/EmergencyBanner';
import { healthie } from '../config/healthie';
import { usePageMeta } from '../hooks/usePageMeta';

// Patient accounts are created in Healthie when a patient books, not on this site.
// This page explains that flow instead of collecting personal details it couldn't store.
const steps = [
  ['Choose a service', 'Pick the care you need from our services.'],
  ['Answer a few questions', 'A short check-in confirms online care is right for you.'],
  ['Complete your booking', 'Enter your details in our secure booking form, provided by Healthie.'],
  ['Check your email', 'You will receive an email from your patient portal with next steps, and your clinician will reply there.'],
];

export default function SignUp() {
  usePageMeta('Create your account', 'Set up your secure Curbside Health patient account.');
  return (
    <AuthExperience mode="signup">
      <div className="auth-form-shell auth-form-shell--signup max-w-xl">
        <span className="section-eyebrow">Get started</span>
        <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.025em] text-slate-deep">Your account starts<br />with your first visit.</h2>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
          There&apos;s no separate sign-up. Your secure patient account is created when you book your first visit.
        </p>

        <div className="mt-6">
          <EmergencyBanner />
        </div>

        <ol className="auth-form-card mt-8 space-y-4">
          {steps.map(([title, description], index) => (
            <li key={title} className="flex items-start gap-3">
              <span className="auth-step-number shrink-0">{index + 1}</span>
              <div>
                <p className="text-sm font-bold text-slate-800">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <Link to="/get-started" className="btn-primary mt-8 w-full py-3.5">
          Choose a service
        </Link>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already booked with us?{' '}
          <a href={healthie.portalSignInUrl} className="font-semibold text-teal-accent hover:underline">
            Sign in to your patient portal
          </a>
        </p>
      </div>
    </AuthExperience>
  );
}
