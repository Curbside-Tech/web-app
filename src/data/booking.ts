import type { Treatment } from '../types';
import { ALGORITHMS, type TreatmentAlgorithm } from './algorithms';
import { treatments } from './treatments';

export type BookingRoute =
  /** The service has a red-flag screen that must be completed before booking. */
  | { kind: 'triage'; algorithm: TreatmentAlgorithm }
  /** A listed service whose booking flow is not available yet (e.g. subscription services). */
  | { kind: 'coming-soon'; treatment: Treatment }
  /** Missing or unknown service id. Never fall back to another service's screen. */
  | { kind: 'not-found' };

export function resolveBooking(treatmentId: string | null | undefined): BookingRoute {
  if (!treatmentId) return { kind: 'not-found' };

  if (Object.hasOwn(ALGORITHMS, treatmentId)) {
    return { kind: 'triage', algorithm: ALGORITHMS[treatmentId] };
  }

  const treatment = treatments.find((item) => item.id === treatmentId);
  if (treatment) return { kind: 'coming-soon', treatment };

  return { kind: 'not-found' };
}
