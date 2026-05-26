/**
 * ============================================================
 * DASHBOARD PAGE — src/pages/DashboardPage.tsx (Phase 3)
 * ============================================================
 *
 * NOW SHOWS:
 * - Real email stats from inbox (when Gmail connected)
 * - Gmail connection status
 * - Quick connect button if not connected
 * - Activity feed placeholder
 * ============================================================
 */

import { useNavigate } from 'react-router-dom'
import {
  Inbox,
  Send,
  Users,
  Mail,
  Clock,
  Plus,
  ArrowUpRight,
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useInbox } from '@/features/mail/hooks/useMails'
import { useContacts } from '@/features/contacts/hooks/useContacts'

/** Format an ISO date string as a human-readable relative time. */
function formatTimeAgo(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const seconds = Math.floor((now - then) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function DashboardPage() {
  const { openCompose } = useAppStore()
  const { user, session } = useAuth()
  const navigate = useNavigate()

  const hasGoogleToken = !!session?.provider_token
  const { data: threads } = useInbox(hasGoogleToken)
  const { contacts } = useContacts()

  // Calculate real stats
  const totalEmails = threads?.reduce((acc, t) => acc + t.message_count, 0) || 0
  const unreadCount = threads?.filter(t => !t.is_read).length || 0
  const totalThreads = threads?.length || 0
  const contactCount = contacts?.length || 0

  const STATS = [
    {
      label: 'Email Threads',
      value: hasGoogleToken ? totalThreads.toString() : '—',
      change: hasGoogleToken ? 'Synced from Gmail' : 'Connect Gmail',
      icon: Mail,
      color: 'from-brand-600 to-brand-400',
      shadow: 'shadow-brand-600/20',
    },
    {
      label: 'Unread',
      value: hasGoogleToken ? unreadCount.toString() : '—',
      change: unreadCount > 0 ? `${unreadCount} need attention` : 'All caught up',
      icon: Inbox,
      color: 'from-blue-600 to-blue-400',
      shadow: 'shadow-blue-600/20',
    },
    {
      label: 'Messages',
      value: hasGoogleToken ? totalEmails.toString() : '—',
      change: hasGoogleToken ? 'Total messages' : '',
      icon: Send,
      color: 'from-emerald-600 to-emerald-400',
      shadow: 'shadow-emerald-600/20',
    },
    {
      label: 'Contacts',
      value: hasGoogleToken ? contactCount.toString() : '—',
      change: hasGoogleToken
        ? contactCount > 0
          ? `${contactCount} unique contacts`
          : 'No contacts yet'
        : 'Connect Gmail',
      icon: Users,
      color: 'from-amber-600 to-amber-400',
      shadow: 'shadow-amber-600/20',
    },
  ]

  const QUICK_ACTIONS = [
    { label: 'Compose Email', icon: Plus, onClick: openCompose },
    { label: 'View Inbox', icon: Inbox, onClick: () => navigate('/inbox') },
    { label: 'Recent Activity', icon: Clock, onClick: () => navigate('/logs') },
  ]

  // Get user's first name or email prefix
  const displayName = user?.user_metadata?.full_name
    || user?.email?.split('@')[0]
    || 'there'

  return (
    <div className="space-y-8 p-6">
      {/* Page Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-text-primary">
          Welcome back, {displayName} 👋
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Here's what's happening with your communications today.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <div
            key={stat.label}
            className="glass glass-hover group cursor-pointer rounded-xl p-5 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-text-primary">{stat.value}</p>
                {stat.change && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-text-muted">
                    {hasGoogleToken && <ArrowUpRight className="h-3 w-3 text-success" />}
                    {stat.change}
                  </p>
                )}
              </div>
              <div className={`rounded-lg bg-gradient-to-br ${stat.color} p-2.5 shadow-lg ${stat.shadow} transition-transform duration-300 group-hover:scale-110`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions + Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <div className="glass rounded-xl p-6 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Quick Actions
          </h3>
          <div className="space-y-2">
            {QUICK_ACTIONS.map(({ label, icon: Icon, onClick }) => (
              <button
                key={label}
                onClick={onClick}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-text-secondary transition-all duration-200 hover:bg-surface-200 hover:text-text-primary"
              >
                <Icon className="h-4 w-4 text-brand-400" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-border bg-surface-50 p-6 lg:col-span-2 animate-fade-in" style={{ animationDelay: '500ms' }}>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Recent Activity
          </h3>

          {hasGoogleToken && threads && threads.length > 0 ? (
            <div className="space-y-1">
              {threads.slice(0, 5).map((thread) => (
                <button
                  key={thread.id}
                  onClick={() => navigate('/inbox')}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-200"
                >
                  {/* Avatar */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
                    {(thread.from_name?.[0] || thread.from_email?.[0] || '?').toUpperCase()}
                  </div>

                  {/* From + Subject */}
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm ${thread.is_read ? 'text-text-secondary' : 'font-semibold text-text-primary'}`}>
                      {thread.from_name || thread.from_email}
                    </p>
                    <p className="truncate text-xs text-text-muted">
                      {thread.subject || '(no subject)'}
                    </p>
                  </div>

                  {/* Time */}
                  <span className="shrink-0 text-xs text-text-muted">
                    {formatTimeAgo(thread.date)}
                  </span>
                </button>
              ))}
            </div>
          ) : hasGoogleToken ? (
            <p className="py-4 text-center text-sm text-text-muted">No recent emails found.</p>
          ) : (
            <p className="py-4 text-center text-sm text-text-muted">Connect Gmail to see recent activity.</p>
          )}
        </div>
      </div>
    </div>
  )
}
