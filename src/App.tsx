/**
 * ============================================================
 * APP ROUTER — src/App.tsx
 * ============================================================
 *
 * WHAT: The root component that defines ALL routes in the app.
 *
 * REACT ROUTER CONCEPTS:
 *
 * 1. <BrowserRouter> — wraps the entire app, enables URL-based navigation
 *    Uses the browser's History API (clean URLs like /inbox, not #/inbox)
 *
 * 2. <Routes> — container for all route definitions
 *
 * 3. <Route element={<Layout />}> — "layout route"
 *    - Wraps child routes in a shared layout (sidebar, topbar, etc.)
 *    - Layout uses <Outlet /> to render the matched child route
 *
 * 4. Nested routes:
 *    <Route element={<AppLayout />}>       ← shared sidebar/topbar
 *      <Route path="/" element={<Dashboard />} />  ← renders inside AppLayout
 *      <Route path="/inbox" element={<Inbox />} /> ← same layout, different page
 *    </Route>
 *
 * WHY nested layouts?
 * - Sidebar stays mounted when navigating (no flash/re-render)
 * - Auth pages get a completely different layout
 * - Clean separation of concerns
 * ============================================================
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Layouts
import AppLayout from '@/layouts/AppLayout'
import AuthLayout from '@/layouts/AuthLayout'
import ProtectedRoute from '@/components/ProtectedRoute'

// Pages
import DashboardPage from '@/pages/DashboardPage'
import InboxPage from '@/pages/InboxPage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import SettingsPage from '@/pages/SettingsPage'
import ContactsPage from '@/pages/ContactsPage'
import LabelsPage from '@/pages/LabelsPage'
import LogsPage from '@/pages/LogsPage'
import { SentPage, StarredPage, DraftsPage } from '@/pages/PlaceholderPages'

/**
 * TanStack Query Client
 *
 * WHAT: Manages all server-state (API data) caching and fetching.
 *
 * WHY not just useState + fetch?
 * - useState + fetch = you manually handle loading, errors, caching, refetching
 * - TanStack Query = all of that is automatic
 * - Data stays cached → instant page switches
 * - Auto-refetch when tab gets focus
 * - Pagination, infinite scroll, optimistic updates — built in
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't refetch on window focus during development (less noisy)
      refetchOnWindowFocus: false,
      // Retry failed requests once
      retry: 1,
      // Data is "fresh" for 30 seconds (won't refetch if accessed again within 30s)
      staleTime: 30 * 1000,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* ═══ AUTH ROUTES (no sidebar, centered layout) ═══ */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>

          {/* ═══ APP ROUTES (protected + sidebar + topbar layout) ═══ */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/inbox" element={<InboxPage />} />
              <Route path="/sent" element={<SentPage />} />
              <Route path="/starred" element={<StarredPage />} />
              <Route path="/drafts" element={<DraftsPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/labels" element={<LabelsPage />} />
              <Route path="/logs" element={<LogsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
