/**
 * ============================================================
 * AUTH LAYOUT — src/layouts/AuthLayout.tsx
 * ============================================================
 *
 * WHAT: Layout wrapper for login/signup pages.
 *
 * STRUCTURE:
 * ┌──────────────────────────────────────────┐
 * │                                          │
 * │         ┌──────────────────┐             │
 * │         │   Logo           │             │
 * │         │   Form content   │             │
 * │         │   (Outlet)       │             │
 * │         └──────────────────┘             │
 * │                                          │
 * └──────────────────────────────────────────┘
 *
 * WHY separate layout?
 * - Auth pages have NO sidebar or nav bar
 * - They're centered with a gradient background
 * - Different visual context from the main app
 * ============================================================
 */

import { Outlet } from 'react-router-dom'
import { Mail } from 'lucide-react'

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-0">
      {/* Background gradient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-600/10 blur-[128px]" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-brand-400/8 blur-[128px]" />
      </div>

      {/* Auth Card */}
      <div className="relative z-10 w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 shadow-lg shadow-brand-600/30">
            <Mail className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight gradient-text">Zmail</span>
        </div>

        {/* Form Card */}
        <div className="glass rounded-2xl p-8 shadow-2xl shadow-black/20">
          <Outlet />
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-text-muted">
          © {new Date().getFullYear()} ZEEXAI — Unified Communication Dashboard
        </p>
      </div>
    </div>
  )
}
