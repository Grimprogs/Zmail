/**
 * ============================================================
 * ENTRY POINT — src/main.tsx
 * ============================================================
 *
 * WHAT: The very first file that runs when your app loads.
 *
 * FLOW:
 * 1. Browser loads index.html
 * 2. index.html has <script src="main.tsx">
 * 3. main.tsx runs → renders <App /> into the #root div
 *
 * REACT CONCEPTS:
 * - StrictMode: Runs components twice in development to catch bugs
 *   (doesn't affect production, just helps find issues early)
 * - createRoot: React 18+ way to mount the app (replaces ReactDOM.render)
 *
 * CSS IMPORTS:
 * - index.css: Our design system (colors, fonts, animations)
 * - theme.css: shadcn/ui theme variables
 * ============================================================
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './theme.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
