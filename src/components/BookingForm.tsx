import { Link, useLocation, useSearchParams } from 'react-router-dom';
import DynamicTriage from '../pages/DynamicTriage';
import { resolveBooking } from '../data/booking';
import EmergencyBanner from './EmergencyBanner';
import GlassCard from './GlassCard';
import PageShell from './layout/PageShell';
import { usePageMeta } from '../hooks/usePageMeta';

function BookingNotice({ title, message }: { title: string; message: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <EmergencyBanner />
      <GlassCard padding="lg" className="mt-8 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-deep">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{message}</p>
        <Link to="/get-started" className="btn-primary mt-8 inline-flex px-6 py-3 text-sm">
          View available services
        </Link>
      </GlassCard>
    </div>
  );
}

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  // Treatment id from the query string, or from router state set by the service cards.
  const state = location.state as { treatment?: { id?: string }; treatmentId?: string } | null;
  const treatmentId = searchParams.get('treatment') || state?.treatment?.id || state?.treatmentId;

  const route = resolveBooking(treatmentId);
  usePageMeta(
    route.kind === 'triage'
      ? `${route.algorithm.name} check-in`
      : route.kind === 'coming-soon'
        ? `${route.treatment.name} (coming soon)`
        : 'Service not found',
    'Answer a few short questions to start your private visit with a licensed clinician.',
  );

  return (
    <PageShell>
      {route.kind === 'triage' && <DynamicTriage algorithm={route.algorithm} />}
      {route.kind === 'coming-soon' && (
        <BookingNotice
          title={`${route.treatment.name} is coming soon`}
          message="Online booking for this service isn't open yet. Please check back soon, or choose another service."
        />
      )}
      {route.kind === 'not-found' && (
        <BookingNotice
          title="We couldn't find that service"
          message="The link you followed doesn't match one of our services. Please choose a service to begin."
        />
      )}
    </PageShell>
  );
}
