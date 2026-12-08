import { describe, expect, it } from 'vitest';
import { isAtLeast18, isValidEmail, isValidPhone } from './validation';

// Local-time dates (tests run in America/New_York, see vitest.config.ts).
const on = (year: number, month: number, day: number) => new Date(year, month - 1, day, 9, 0);

describe('isAtLeast18', () => {
  it('runs in America/New_York (guards the time-zone regression tests below)', () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('America/New_York');
    expect(new Date(2026, 11, 8).getTimezoneOffset()).toBe(300);
  });

  it('rejects the day before the 18th birthday (regression: UTC parsing allowed this)', () => {
    expect(isAtLeast18('2008-12-09', on(2026, 12, 8))).toBe(false);
  });

  it('accepts on the 18th birthday', () => {
    expect(isAtLeast18('2008-12-09', on(2026, 12, 9))).toBe(true);
  });

  it('handles late-evening local time on the day before the birthday', () => {
    expect(isAtLeast18('2008-12-09', new Date(2026, 11, 8, 23, 30))).toBe(false);
  });

  it('treats a 29 Feb birthday as reached on 1 Mar in non-leap years', () => {
    expect(isAtLeast18('2008-02-29', on(2026, 2, 28))).toBe(false);
    expect(isAtLeast18('2008-02-29', on(2026, 3, 1))).toBe(true);
  });

  it('accepts adults and rejects minors', () => {
    expect(isAtLeast18('1980-06-15', on(2026, 12, 9))).toBe(true);
    expect(isAtLeast18('2015-01-01', on(2026, 12, 9))).toBe(false);
  });

  it.each(['', 'not-a-date', '12/09/2008', '2008-1-9'])('rejects malformed input %j', (value) => {
    expect(isAtLeast18(value, on(2026, 12, 9))).toBe(false);
  });
});

describe('isValidEmail', () => {
  it.each(['a@b.co', 'first.last+tag@example.org'])('accepts %s', (v) => expect(isValidEmail(v)).toBe(true));
  it.each(['', 'a@b', 'a b@c.com', '@c.com'])('rejects %j', (v) => expect(isValidEmail(v)).toBe(false));
});

describe('isValidPhone', () => {
  it.each(['(555) 123-4567', '+1 555 123 4567'])('accepts %s', (v) => expect(isValidPhone(v)).toBe(true));
  it.each(['', '555-1234'])('rejects %j', (v) => expect(isValidPhone(v)).toBe(false));
});
