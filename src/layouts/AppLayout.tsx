/**
 * ============================================================
 * APP LAYOUT — src/layouts/AppLayout.tsx
 * ============================================================
 *
 * WHAT: The main application shell that wraps ALL authenticated pages.
 *
 * STRUCTURE:
 * ┌──────────────────────────────────────────┐
 * │ Sidebar │          Top Bar               │
 * │         │────────────────────────────────│
 * │  nav    │                                │
 * │  links  │       Main Content             │
 * │         │       (Outlet renders here)     │
 * │         │                                │
 * │ compose │                                │
 * │  btn    │                                │
 * └──────────────────────────────────────────┘
 *
 * REACT CONCEPTS:
 * - <Outlet /> from React Router renders child routes here
 * - Zustand store controls sidebar collapsed/expanded state
 * - NavLink automatically adds "active" class to current route
 *
 * WHY this pattern?
 * - Sidebar + TopBar stay mounted across page changes (no re-render flicker)
 * - Only the <Outlet /> content swaps when navigating
 * - This is how Gmail, Slack, Linear, and every SaaS app works
 * ============================================================
 */

import { useState } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { getInitials } from '@/utils/formatters'
import ComposeModal from '@/features/mail/components/ComposeModal'
import {
  Inbox,
  Send,
  Users,
  BarChart3,
  Settings,
  PenSquare,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Mail,
  FileText,
  Star,
  Tag,
  Activity,
  LogOut,
  User,
} from 'lucide-react'

// Navigation items — each is a sidebar link
const NAV_ITEMS = [
  { to: '/',          icon: BarChart3,  label: 'Dashboard' },
  { to: '/inbox',     icon: Inbox,      label: 'Inbox',     badge: 3 },
  { to: '/sent',      icon: Send,       label: 'Sent' },
  { to: '/starred',   icon: Star,       label: 'Starred' },
  { to: '/drafts',    icon: FileText,   label: 'Drafts' },
  { to: '/contacts',  icon: Users,      label: 'Contacts' },
  { to: '/labels',    icon: Tag,        label: 'Labels' },
  { to: '/logs',      icon: Activity,   label: 'Activity' },
  { to: '/settings',  icon: Settings,   label: 'Settings' },
]

export default function AppLayout() {
  const { sidebarCollapsed, toggleSidebar, openCompose } = useAppStore()
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/inbox?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  // Get page title from current route
  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname)
  const pageTitle = currentNav?.label || 'Zmail'

  // Get user display info
  const userEmail = user?.email || ''
  const userInitials = getInitials(userEmail)

  return (
    <div className="flex h-screen overflow-hidden bg-surface-0">
      {/* ═══════════ SIDEBAR ═══════════ */}
      <aside
        className={`
          flex flex-col border-r border-border bg-surface-50
          transition-all duration-300 ease-in-out
          ${sidebarCollapsed ? 'w-[68px]' : 'w-[260px]'}
        `}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-border px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600">
            <Mail className="h-5 w-5 text-white" />
          </div>
          {!sidebarCollapsed && (
            <span className="text-lg font-bold tracking-tight gradient-text animate-fade-in">
              Zmail
            </span>
          )}
        </div>

        {/* Compose Button */}
        <div className="p-3">
          <button
            onClick={openCompose}
            className={`
              flex w-full items-center justify-center gap-2 rounded-xl
              bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white
              shadow-lg shadow-brand-600/20
              transition-all duration-200
              hover:bg-brand-500 hover:shadow-brand-500/30 hover:scale-[1.02]
              active:scale-[0.98]
              ${sidebarCollapsed ? 'px-2' : ''}
            `}
          >
            <PenSquare className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Compose</span>}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `
                group flex items-center gap-3 rounded-lg px-3 py-2 text-sm
                transition-all duration-150
                ${isActive
                  ? 'bg-brand-600/10 text-brand-400 font-medium'
                  : 'text-text-secondary hover:bg-surface-200 hover:text-text-primary'
                }
                ${sidebarCollapsed ? 'justify-center px-2' : ''}
              `}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  {badge && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Collapse Toggle */}
        <div className="border-t border-border p-3">
          <button
            onClick={toggleSidebar}
            className="flex w-full items-center justify-center rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-200 hover:text-text-secondary"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>
      </aside>

      {/* ═══════════ MAIN CONTENT AREA ═══════════ */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface-50/50 px-6 backdrop-blur-md">
          <h1 className="text-lg font-semibold text-text-primary">{pageTitle}</h1>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="Search emails, contacts..."
                className="
                  h-9 w-64 rounded-lg border border-border bg-surface-100 pl-9 pr-4
                  text-sm text-text-primary placeholder-text-muted
                  transition-all duration-200
                  focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30
                  focus:w-80
                "
              />
            </div>

            {/* Notifications */}
            <button className="relative rounded-lg p-2 text-text-secondary transition-colors hover:bg-surface-200 hover:text-text-primary">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
            </button>

            {/* User Avatar + Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white transition-transform hover:scale-105"
                title={userEmail}
              >
                {userInitials || 'Z'}
              </button>

              {/* User dropdown menu */}
              {userMenuOpen && (
                <>
                  {/* Invisible overlay to close menu on click outside */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-surface-100 p-2 shadow-xl shadow-black/20 animate-fade-in">
                    {/* User info */}
                    <div className="mb-2 rounded-lg bg-surface-200 px-3 py-2.5">
                      <p className="text-sm font-medium text-text-primary truncate">{userEmail}</p>
                      <p className="text-xs text-text-muted">ZEEXAI Team</p>
                    </div>
                    {/* Menu items */}
                    <button
                      onClick={() => { setUserMenuOpen(false) }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-200 hover:text-text-primary"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </button>
                    <button
                      onClick={() => { setUserMenuOpen(false) }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-200 hover:text-text-primary"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </button>
                    <div className="my-1 h-px bg-border" />
                    <button
                      onClick={async () => {
                        setUserMenuOpen(false)
                        await signOut()
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-danger transition-colors hover:bg-danger/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content (child routes render here) */}
        <main className="flex-1 overflow-y-auto bg-surface-0">
          <Outlet />
        </main>
      </div>

      {/* ═══════════ COMPOSE MODAL (available on all pages) ═══════════ */}
      <ComposeModal />
    </div>
  )
}
