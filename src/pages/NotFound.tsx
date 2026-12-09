import { Link } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import PageShell from '../components/layout/PageShell';
import { usePageMeta } from '../hooks/usePageMeta';

export default function NotFound() {
  usePageMeta('Page not found', "The page you're looking for doesn't exist.");
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
        <GlassCard padding="lg" className="text-center">
          <span className="section-eyebrow">Page not found</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-deep">We couldn&apos;t find that page.</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            The link may be out of date. If you are experiencing a medical emergency, call 911.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/" className="btn-primary px-6 py-3 text-sm">Go to home page</Link>
            <Link to="/get-started" className="btn-secondary px-6 py-3 text-sm">View services</Link>
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}
