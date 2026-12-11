import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import './styles/base.css'
import './styles/focus.css'
import { router } from './router'
import './styles/reflow.css'
import './styles/print.css'
import { printAnimationsFromFirstFrame } from './animations/printFirstFrame'

printAnimationsFromFirstFrame(window)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
