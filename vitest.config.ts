import { defineConfig } from 'vitest/config';

// Run tests in a US time zone so date logic is exercised where patients are,
// and results don't depend on the developer's or CI machine's zone.
process.env.TZ = 'America/New_York';

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
