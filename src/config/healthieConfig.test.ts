import { describe, expect, it } from 'vitest';
import { ALGORITHMS } from '../data/algorithms';
import { createHealthieConfig, HealthieConfigError } from './healthieConfig';

// The exact URLs hard-coded before this config existed. Defaults must reproduce them.
const PREVIOUS_URLS = {
  uti: 'https://securestaging.gethealthie.com/appointments/embed_appt?dietitian_id=6590487&embed_form_id=2391967&form_only=true&primary_color=4A9625',
  uri: 'https://securestaging.gethealthie.com/appointments/embed_appt?dietitian_id=6590487&embed_form_id=2391968&form_only=true&primary_color=4A9625',
  sti: 'https://securestaging.gethealthie.com/appointments/embed_appt?dietitian_id=6590487&embed_form_id=2391969&form_only=true&primary_color=4A9625',
  portal: 'https://securestaging.gethealthie.com/users/sign_in',
};

const PRODUCTION_ENV = {
  VITE_HEALTHIE_BASE_URL: 'https://secure.gethealthie.com',
  VITE_HEALTHIE_PROVIDER_ID: '111',
  VITE_HEALTHIE_FORM_ID_UTI: '201',
  VITE_HEALTHIE_FORM_ID_URI: '202',
  VITE_HEALTHIE_FORM_ID_STI: '203',
};

describe('createHealthieConfig', () => {
  describe('with no variables set (current staging setup)', () => {
    const config = createHealthieConfig({});

    it('reproduces the previous hard-coded booking URLs exactly', () => {
      expect(config.bookingEmbedUrl('uti')).toBe(PREVIOUS_URLS.uti);
      expect(config.bookingEmbedUrl('uri')).toBe(PREVIOUS_URLS.uri);
      expect(config.bookingEmbedUrl('sti')).toBe(PREVIOUS_URLS.sti);
    });

    it('reproduces the previous portal sign-in URL and reports staging', () => {
      expect(config.portalSignInUrl).toBe(PREVIOUS_URLS.portal);
      expect(config.isStaging).toBe(true);
    });

    it('treats blank variables as unset', () => {
      const blank = createHealthieConfig({ VITE_HEALTHIE_BASE_URL: '  ', VITE_HEALTHIE_FORM_ID_UTI: '' });
      expect(blank.bookingEmbedUrl('uti')).toBe(PREVIOUS_URLS.uti);
    });
  });

  it('has a booking form for every service that has a triage screen', () => {
    const config = createHealthieConfig({});
    for (const id of Object.keys(ALGORITHMS)) {
      expect(config.bookingEmbedUrl(id), id).toBeDefined();
    }
  });

  it.each(['video-consult', 'chronic-care', 'unknown', '', '__proto__', 'toString'])(
    'returns no booking URL for %j',
    (service) => {
      expect(createHealthieConfig({}).bookingEmbedUrl(service)).toBeUndefined();
    },
  );

  it('switches every URL to production when all production variables are set', () => {
    const config = createHealthieConfig(PRODUCTION_ENV);
    expect(config.isStaging).toBe(false);
    expect(config.portalSignInUrl).toBe('https://secure.gethealthie.com/users/sign_in');
    expect(config.bookingEmbedUrl('uti')).toBe(
      'https://secure.gethealthie.com/appointments/embed_appt?dietitian_id=111&embed_form_id=201&form_only=true&primary_color=4A9625',
    );
    expect(config.bookingEmbedUrl('uri')).toContain('embed_form_id=202');
    expect(config.bookingEmbedUrl('sti')).toContain('embed_form_id=203');
  });

  it('normalises the base URL to its origin', () => {
    const config = createHealthieConfig({ ...PRODUCTION_ENV, VITE_HEALTHIE_BASE_URL: 'https://secure.gethealthie.com/some/path/' });
    expect(config.baseUrl).toBe('https://secure.gethealthie.com');
  });

  it('refuses a non-staging base URL without its own ids (no mixing staging ids into production)', () => {
    expect(() => createHealthieConfig({ VITE_HEALTHIE_BASE_URL: 'https://secure.gethealthie.com' })).toThrow(
      /VITE_HEALTHIE_PROVIDER_ID, VITE_HEALTHIE_FORM_ID_UTI, VITE_HEALTHIE_FORM_ID_URI, VITE_HEALTHIE_FORM_ID_STI/,
    );
    const { VITE_HEALTHIE_FORM_ID_STI: _omit, ...missingOne } = PRODUCTION_ENV;
    expect(() => createHealthieConfig(missingOne)).toThrow(/VITE_HEALTHIE_FORM_ID_STI/);
  });

  it.each([
    'http://secure.gethealthie.com',
    'https://gethealthie.com.evil.example',
    'https://example.com',
    'not a url',
  ])('rejects base URL %j', (url) => {
    expect(() => createHealthieConfig({ ...PRODUCTION_ENV, VITE_HEALTHIE_BASE_URL: url })).toThrow(HealthieConfigError);
  });

  it.each(['abc', '12 34', '1&embed_form_id=999', '-1'])('rejects non-numeric id %j', (id) => {
    expect(() => createHealthieConfig({ VITE_HEALTHIE_FORM_ID_UTI: id })).toThrow(/VITE_HEALTHIE_FORM_ID_UTI/);
  });
});
