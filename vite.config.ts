import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from https://<owner>.github.io/study-guide/
  base: '/study-guide/',
  plugins: [react()],
  test: {
    projects: [
      {
        // Plain logic tests (*.test.ts) run in Node: fast, and they can read files.
        extends: true,
        test: { name: 'unit', environment: 'node', include: ['tests/**/*.test.ts'] },
      },
      {
        // Component tests (*.test.tsx) get a browser-like DOM for React Testing Library.
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['tests/**/*.test.tsx'],
          setupFiles: ['tests/setup.ts'],
        },
      },
    ],
  },
})
