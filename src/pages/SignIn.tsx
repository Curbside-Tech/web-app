import { Link } from 'react-router-dom';
import AuthExperience from '../components/layout/AuthExperience';
import { healthie } from '../config/healthie';
import { usePageMeta } from '../hooks/usePageMeta';

// Patient accounts live in Healthie, so signing in hands off to the Healthie patient portal.
export default function SignIn() {
  usePageMeta('Sign in', 'Sign in to your secure Curbside Health patient portal.');
  return (
    <AuthExperience mode="signin">
      <div className="auth-form-shell max-w-md">
        <span className="section-eyebrow">Welcome back</span>
        <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.025em] text-slate-deep">Your care space<br />is waiting.</h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Your visits, messages from your clinician and care plans are in your patient portal, provided by our
          medical records partner, Healthie.
        </p>
        <div className="auth-divider mt-8"><span>Patient portal</span></div>
        <a href={healthie.portalSignInUrl} className="btn-primary mt-7 w-full py-3.5">
          Sign in to your patient portal
        </a>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">You&apos;ll be taken to Healthie&apos;s secure sign-in page.</p>
        <p className="mt-8 border-t border-[#d6e8f1] pt-6 text-sm text-slate-600">
          New to Curbside? <Link to="/sign-up" className="font-bold text-teal-accent hover:underline">See how to get started</Link>
        </p>
        <p className="mt-6 text-xs leading-relaxed text-slate-500">This service is not for medical emergencies. If you are experiencing an emergency, call 911.</p>
      </div>
    </AuthExperience>
  );
}
