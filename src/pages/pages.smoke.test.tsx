import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import BookingPage from '../components/BookingForm';
import { healthie } from '../config/healthie';
import About from './About';
import Contact from './Contact';
import NotFound from './NotFound';
import SignIn from './SignIn';
import SignUp from './SignUp';

// Renders pages to HTML (no browser) to check what a patient would actually see.
function render(element: ReactElement, url = '/') {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="*" element={element} />
      </Routes>
    </MemoryRouter>,
  );
}

const portalHref = `href="${healthie.portalSignInUrl}"`;

describe('pages that hand off to Healthie', () => {
  it('sign-in links to the Healthie portal and collects no credentials', () => {
    const html = render(<SignIn />);
    expect(html).toContain(portalHref);
    expect(html).not.toMatch(/<form|<input/);
  });

  it('sign-up explains booking-first accounts and collects no personal details', () => {
    const html = render(<SignUp />);
    expect(html).toContain('href="/get-started"');
    expect(html).toContain(portalHref);
    expect(html).not.toMatch(/<form|<input|Upload photo ID|selfie/i);
  });

  it('contact page offers real routes instead of a form that discards messages', () => {
    const html = render(<Contact />);
    expect(html).not.toMatch(/<form|<input|<textarea/);
    expect(html).not.toContain('Your message has been received');
    expect(html).toContain(portalHref);
    expect(html).toContain('mailto:feedback@curbsidehealth.com');
    expect(html).toContain('mailto:support@curbsidehealth.com');
  });
});

describe('/booking', () => {
  it.each(['uti', 'uri', 'sti'])('shows the first triage question for %s', (id) => {
    const html = render(<BookingPage />, `/booking?treatment=${id}`);
    expect(html).toContain('triage-question-state');
    expect(html).not.toMatch(/encrypted, and reviewed|reviewed discreetly/);
  });

  it.each(['video-consult', 'chronic-care'])('shows "coming soon" for %s, not the UTI questions', (id) => {
    const html = render(<BookingPage />, `/booking?treatment=${id}`);
    expect(html).toContain('coming soon');
    expect(html).not.toContain('Are you male or female?');
  });

  it.each(['/booking', '/booking?treatment=nope'])('shows "service not found" for %s', (url) => {
    const html = render(<BookingPage />, url);
    expect(html).toContain('We couldn&#x27;t find that service');
    expect(html).not.toContain('Are you male or female?');
  });
});

describe('unknown pages', () => {
  it('show a 404 page with a way back instead of an empty screen', () => {
    const html = render(<NotFound />, '/no-such-page');
    expect(html).toContain('Page not found');
    expect(html).toContain('href="/"');
  });
});

describe('about page', () => {
  const html = render(<About />, '/about');

  it('shows the doctors’ own bios and local photos, with no stock images', () => {
    expect(html).toContain('board-certified internal medicine physician with 15 years of clinical experience');
    expect(html).toContain('Emergency Medicine, and Critical Care Medicine');
    expect(html).toContain('Dr. Jaffer Nooralam Ahmad is an internal medicine physician and hospitalist');
    expect(html).toMatch(/src="[^"]*abdul-sattar[^"]*\.webp"/);
    expect(html).toMatch(/src="[^"]*sushant-kapoor[^"]*\.webp"/);
    expect(html).toMatch(/src="[^"]*jaffer-ahmad[^"]*\.webp"/);
    expect(html).not.toContain('unsplash');
  });

  it('shows "Board Certified" for all three doctors (Dr. Ahmad confirmed his on 2026-12-13)', () => {
    expect(html.match(/>Board Certified</g)).toHaveLength(3);
  });
});
