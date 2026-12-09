import { describe, expect, it } from 'vitest';
import { resolveBooking } from './booking';

describe('resolveBooking', () => {
  it.each(['uti', 'uri', 'sti'])('sends "%s" to its own triage screen', (id) => {
    const route = resolveBooking(id);
    expect(route.kind).toBe('triage');
    if (route.kind === 'triage') expect(route.algorithm.id).toBe(id);
  });

  it.each(['video-consult', 'chronic-care'])(
    'shows "coming soon" for "%s" instead of another service\'s triage',
    (id) => {
      const route = resolveBooking(id);
      expect(route.kind).toBe('coming-soon');
      if (route.kind === 'coming-soon') expect(route.treatment.id).toBe(id);
    },
  );

  it.each([null, undefined, '', 'unknown', 'UTI', '__proto__', 'toString', 'constructor'])(
    'treats %j as not found and never falls back to UTI',
    (id) => {
      expect(resolveBooking(id).kind).toBe('not-found');
    },
  );
});
