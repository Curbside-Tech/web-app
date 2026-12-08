/**
 * Healthie settings, built from VITE_HEALTHIE_* environment variables.
 *
 * Kept free of `import.meta.env` and browser APIs so vite.config.ts can also run it
 * and fail the build on bad values, instead of shipping a site with broken booking forms.
 * The values are not secrets: they end up in public embed URLs.
 */

export interface HealthieEnv {
  VITE_HEALTHIE_BASE_URL?: string;
  VITE_HEALTHIE_PROVIDER_ID?: string;
  VITE_HEALTHIE_FORM_ID_UTI?: string;
  VITE_HEALTHIE_FORM_ID_URI?: string;
  VITE_HEALTHIE_FORM_ID_STI?: string;
}

/** Healthie staging (sandbox) account, used while testing. Production ids are different. */
export const HEALTHIE_STAGING_DEFAULTS = {
  baseUrl: 'https://securestaging.gethealthie.com',
  providerId: '6590487',
  formIds: { uti: '2391967', uri: '2391968', sti: '2391969' },
} as const;

/** Brand colour passed to the embedded Healthie form. */
const EMBED_PRIMARY_COLOR = '4A9625';

export type HealthieBookingService = keyof typeof HEALTHIE_STAGING_DEFAULTS.formIds;

export interface HealthieConfig {
  /** Origin of the Healthie account, e.g. https://securestaging.gethealthie.com */
  baseUrl: string;
  /** True while pointing at Healthie's staging (sandbox) environment. */
  isStaging: boolean;
  /** Patient portal sign-in page. */
  portalSignInUrl: string;
  /** Booking form embed URL for a service, or undefined if the service has no form. */
  bookingEmbedUrl(service: string): string | undefined;
}

export class HealthieConfigError extends Error {
  constructor(message: string) {
    super(`Healthie config: ${message}`);
    this.name = 'HealthieConfigError';
  }
}

function parseBaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new HealthieConfigError(`VITE_HEALTHIE_BASE_URL is not a valid URL: "${value}"`);
  }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.gethealthie.com')) {
    throw new HealthieConfigError(
      `VITE_HEALTHIE_BASE_URL must be an https://….gethealthie.com address, got "${value}"`,
    );
  }
  return url.origin;
}

function parseId(name: keyof HealthieEnv, value: string): string {
  if (!/^\d+$/.test(value)) {
    throw new HealthieConfigError(`${name} must be a numeric Healthie id, got "${value}"`);
  }
  return value;
}

export function createHealthieConfig(env: HealthieEnv): HealthieConfig {
  // Empty strings count as unset, so a blank Vercel variable falls back to the defaults.
  const read = (name: keyof HealthieEnv) => env[name]?.trim() || undefined;

  const baseUrl = parseBaseUrl(read('VITE_HEALTHIE_BASE_URL') ?? HEALTHIE_STAGING_DEFAULTS.baseUrl);
  const usingStagingAccount = baseUrl === HEALTHIE_STAGING_DEFAULTS.baseUrl;

  // Ids belong to one Healthie account. If the base URL points at a different account,
  // every id must be set explicitly so staging ids are never mixed with production.
  const idVars = [
    'VITE_HEALTHIE_PROVIDER_ID',
    'VITE_HEALTHIE_FORM_ID_UTI',
    'VITE_HEALTHIE_FORM_ID_URI',
    'VITE_HEALTHIE_FORM_ID_STI',
  ] as const;
  if (!usingStagingAccount) {
    const missing = idVars.filter((name) => !read(name));
    if (missing.length > 0) {
      throw new HealthieConfigError(
        `VITE_HEALTHIE_BASE_URL is ${baseUrl}, so these must also be set for that account: ${missing.join(', ')}`,
      );
    }
  }

  const providerId = parseId(
    'VITE_HEALTHIE_PROVIDER_ID',
    read('VITE_HEALTHIE_PROVIDER_ID') ?? HEALTHIE_STAGING_DEFAULTS.providerId,
  );
  const formIds: Record<HealthieBookingService, string> = {
    uti: parseId('VITE_HEALTHIE_FORM_ID_UTI', read('VITE_HEALTHIE_FORM_ID_UTI') ?? HEALTHIE_STAGING_DEFAULTS.formIds.uti),
    uri: parseId('VITE_HEALTHIE_FORM_ID_URI', read('VITE_HEALTHIE_FORM_ID_URI') ?? HEALTHIE_STAGING_DEFAULTS.formIds.uri),
    sti: parseId('VITE_HEALTHIE_FORM_ID_STI', read('VITE_HEALTHIE_FORM_ID_STI') ?? HEALTHIE_STAGING_DEFAULTS.formIds.sti),
  };

  return {
    baseUrl,
    isStaging: new URL(baseUrl).hostname === 'securestaging.gethealthie.com',
    portalSignInUrl: `${baseUrl}/users/sign_in`,
    bookingEmbedUrl(service) {
      if (!Object.hasOwn(formIds, service)) return undefined;
      const params = new URLSearchParams({
        dietitian_id: providerId,
        embed_form_id: formIds[service as HealthieBookingService],
        form_only: 'true',
        primary_color: EMBED_PRIMARY_COLOR,
      });
      return `${baseUrl}/appointments/embed_appt?${params}`;
    },
  };
}
