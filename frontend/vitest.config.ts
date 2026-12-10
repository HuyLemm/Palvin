import { defineConfig } from 'vitest/config'

// Kept separate from vite.config.ts (which loads the Figma Make plugins) so
// tests run fast and without the dev-server-only plugins.
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
    // supabaseClient.ts throws at import time without a URL, and anything a
    // test imports that reaches it (e.g. lib/location.ts) would crash CI,
    // where .env.local doesn't exist. Dummy values keep tests independent of
    // real credentials (and make sure they can never hit the real database).
    env: {
      VITE_SUPABASE_URL: 'http://localhost:54321',
      VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    },
  },
})
