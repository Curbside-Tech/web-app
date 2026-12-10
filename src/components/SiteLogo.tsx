import logoLight from '../assets/logo-horizontal.webp';
import logoDark from '../assets/logo-horizontal-dark.webp';

/** The Curbside wordmark: navy artwork in light mode, a light version in dark mode. */
export default function SiteLogo({ className = '' }: { className?: string }) {
  const shared = `site-logo w-auto object-contain transition-transform duration-200 group-hover:scale-105 ${className}`;
  return (
    <>
      <img src={logoLight} alt="Curbside Health" className={`${shared} dark:hidden`} />
      <img src={logoDark} alt="Curbside Health" className={`${shared} hidden dark:block`} />
    </>
  );
}
