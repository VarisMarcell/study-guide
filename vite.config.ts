import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from https://<owner>.github.io/study-guide/
  base: '/study-guide/',
  plugins: [react()],
})
