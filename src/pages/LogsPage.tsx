/**
 * ============================================================
 * ACTIVITY LOGS PAGE — src/pages/LogsPage.tsx
 * ============================================================
 *
 * WHAT: Timeline view of email activity derived from inbox data.
 *
 * Since there's no dedicated backend log table yet, we build
 * activity entries from the inbox threads — each message in
 * each thread becomes a log entry ("received" or "sent").
 *
 * FEATURES:
 * - Timeline-style left-border layout with colored dots
 * - Blue = received, Green = sent
 * - Relative timestamps (e.g. "3 hours ago")
 * - Sorted newest-first
 * - Loading spinner + empty state
 * ============================================================
 */

import { useMemo } from 'react'
import { Activity, Mail, Send, Loader2 } from 'lucide-react'
import { useInbox } from '@/features/mail/hooks/useMails'
import { useAuth } from '@/features/auth/hooks/useAuth'

// ─── Relative time helper ───────────────────────────────────

function relativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = now - then

  const seconds = Math.floor(diff / 1000)
  if (seconds < 60) return 'just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks}w ago`

  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

// ─── Activity entry type ────────────────────────────────────

interface ActivityEntry {
  id: string
  type: 'received' | 'sent'
  description: string
  subject: string
  timestamp: string
}

// ─── Component ──────────────────────────────────────────────

export default function LogsPage() {
  const { session } = useAuth()
  const hasGoogleToken = !!session?.provider_token
  const { data: threads, isLoading } = useInbox(hasGoogleToken)

  // Build activity entries from all messages across all threads
  const activities = useMemo<ActivityEntry[]>(() => {
    if (!threads) return []

    const entries: ActivityEntry[] = []

    for (const thread of threads) {
      for (const msg of thread.messages) {
        const isSent = msg.is_sent
        const sender = msg.from_name || msg.from_email
        const recipient =
          msg.to_emails.length > 0 ? msg.to_emails[0] : 'unknown'

        entries.push({
          id: msg.gmail_message_id,
          type: isSent ? 'sent' : 'received',
          description: isSent
            ? `Email sent to ${recipient}`
            : `Email received from ${sender}`,
          subject: msg.subject,
          timestamp: msg.gmail_date,
        })
      }
    }

    // Sort newest first
    entries.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )

    return entries
  }, [threads])

  return (
    <div className="space-y-6 p-6">
      {/* ── Header ────────────────────────────────────────── */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-text-primary">Activity Logs</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Recent email activity derived from your inbox.
        </p>
      </div>

      {/* ── Content ───────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-24 animate-fade-in">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          <p className="text-sm text-text-muted">Loading activity…</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-24 animate-fade-in">
          <div className="rounded-full bg-surface-200 p-4">
            <Activity className="h-8 w-8 text-text-muted" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-text-secondary">
              No activity yet
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {hasGoogleToken
                ? 'Your inbox is empty — activity will appear here as emails arrive.'
                : 'Connect your Gmail account to see email activity.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="relative animate-fade-in" style={{ animationDelay: '100ms' }}>
          {/* Vertical timeline line */}
          <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />

          <ul className="space-y-1">
            {activities.map((entry) => {
              const isReceived = entry.type === 'received'
              const Icon = isReceived ? Mail : Send
              const dotColor = isReceived ? 'bg-blue-500' : 'bg-emerald-500'
              const iconColor = isReceived
                ? 'text-blue-400'
                : 'text-emerald-400'

              return (
                <li
                  key={entry.id}
                  className="group relative flex items-start gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-surface-100"
                >
                  {/* Dot on timeline */}
                  <div className="relative z-10 flex h-[30px] w-[30px] shrink-0 items-center justify-center">
                    <span
                      className={`absolute h-2.5 w-2.5 rounded-full ${dotColor} ring-4 ring-surface-0`}
                    />
                  </div>

                  {/* Icon */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-200">
                    <Icon className={`h-4 w-4 ${iconColor}`} />
                  </div>

                  {/* Text */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-text-primary">
                      {entry.description}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-text-muted">
                      {entry.subject}
                    </p>
                  </div>

                  {/* Timestamp */}
                  <span className="shrink-0 text-xs text-text-muted">
                    {relativeTime(entry.timestamp)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
