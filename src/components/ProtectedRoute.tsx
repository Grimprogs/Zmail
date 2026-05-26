/**
 * ============================================================
 * PROTECTED ROUTE — src/components/ProtectedRoute.tsx
 * ============================================================
 *
 * WHAT: A wrapper component that blocks unauthenticated users.
 *
 * HOW IT WORKS:
 * 1. Checks if user is logged in (via useAuth hook)
 * 2. If loading → shows a spinner (session is being checked)
 * 3. If no user → redirects to /login
 * 4. If user exists → renders the child content (Outlet)
 *
 * REACT ROUTER CONCEPT: "Layout Route"
 * We use this as a layout route in App.tsx:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/" element={<Dashboard />} />   ← only renders if logged in
 *   </Route>
 *
 * WHY not check auth in every page?
 * - DRY: write the check once, protect all routes
 * - Consistent: every protected page gets the same loading/redirect behavior
 * - Maintainable: add a new page → it's automatically protected
 * ============================================================
 */

import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Mail } from 'lucide-react'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  // Still checking auth status — show a loading screen
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface-0">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          {/* Animated logo */}
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600 shadow-lg shadow-brand-600/30 animate-pulse-glow">
            <Mail className="h-7 w-7 text-white" />
          </div>
          {/* Loading spinner */}
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-surface-400 border-t-brand-500" />
          <p className="text-sm text-text-muted">Loading Zmail...</p>
        </div>
      </div>
    )
  }

  // Not logged in → redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Logged in → render the child routes
  return <Outlet />
}
