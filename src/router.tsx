import { createHashRouter } from 'react-router'
import { routes } from './routes'

// Hash routing: GitHub Pages has no SPA fallback, so deep links and refreshes
// only work when the route lives after the `#`. See docs/adr/001-tech-stack.md.
export const router = createHashRouter(routes)
