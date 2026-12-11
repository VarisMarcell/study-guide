import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import './styles/base.css'
import './styles/focus.css'
import { router } from './router'
import './styles/reflow.css'
// Last, so its print rules win over the screen rules above (#185).
import './styles/print.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
