import { Link, useLocation } from 'react-router-dom';

/** Phones only: a "Start a visit" button that stays at the bottom of the screen. Hidden where a visit is already being chosen or started. */
export default function MobileStartBar() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/get-started') || pathname.startsWith('/booking')) return null;

  return (
    <>
      {/* Keeps the footer from sitting underneath the fixed bar. */}
      <div aria-hidden="true" className="h-20 md:hidden" />
      <div className="mobile-start-bar fixed inset-x-0 bottom-0 z-40 md:hidden">
        <Link to="/get-started" className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold">
          Start a visit <span aria-hidden="true">→</span>
        </Link>
      </div>
    </>
  );
}
