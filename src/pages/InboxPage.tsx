/**
 * ============================================================
 * INBOX PAGE — src/pages/InboxPage.tsx
 * ============================================================
 *
 * GMAIL CLONE UI
 * - Clean, flat, utilitarian design
 * - Standard table-like or compact list view
 * - No overlapping headers
 * - Standard fonts and spacing
 * ============================================================
 */

import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RefreshCw, ArrowLeft, Loader2, AlertCircle, Mail, MoreVertical, Star, CornerUpLeft } from 'lucide-react'
import { useInbox, type ThreadSummary } from '@/features/mail/hooks/useMails'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAppStore } from '@/store/useAppStore'
import { formatEmailDate, getInitials } from '@/utils/formatters'
import type { ParsedEmail } from '@/features/mail/api/gmailService'

const AVATAR_COLORS = [
  'bg-brand-600', 'bg-emerald-600', 'bg-amber-600',
  'bg-pink-600', 'bg-cyan-600', 'bg-violet-600',
  'bg-rose-600', 'bg-teal-600',
]

function getAvatarColor(email: string): string {
  let hash = 0
  for (let i = 0; i < email.length; i++) hash = ((hash << 5) - hash) + email.charCodeAt(i)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export default function InboxPage() {
  const [selectedThread, setSelectedThread] = useState<ThreadSummary | null>(null)
  const [activeFilter, setActiveFilter] = useState('all')
  const [filterEmail, setFilterEmail] = useState<string | undefined>(undefined)
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') || undefined
  const { session, user } = useAuth()

  const hasGoogleToken = !!session?.provider_token
  const userEmail = user?.email || ''

  // If there's a search query from the URL, use it as the Gmail query; otherwise use filterEmail
  const { data: threads, isLoading, error, refetch, isFetching } = useInbox(hasGoogleToken, filterEmail, searchQuery)

  const filteredThreads = threads?.filter(t => {
    if (activeFilter === 'unread') return !t.is_read
    if (activeFilter === 'starred') return t.is_starred
    return true
  })

  return (
    <div className="flex h-full bg-surface-0 text-text-primary">
      {/* ═══ THREAD LIST PANEL (Like Gmail's reading pane list) ═══ */}
      <div className={`${selectedThread ? 'hidden lg:flex' : 'flex'} w-full lg:w-[350px] xl:w-[400px] flex-col border-r border-border bg-surface-50`}>
        
        {/* Top Controls Bar */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-surface-50">
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="p-2 rounded-full hover:bg-surface-200 text-text-secondary disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            </button>
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-transparent text-sm font-medium text-text-primary focus:outline-none cursor-pointer"
            >
              <option className="bg-surface-200" value="all">All</option>
              <option className="bg-surface-200" value="unread">Unread</option>
              <option className="bg-surface-200" value="starred">Starred</option>
            </select>
          </div>
          
          {hasGoogleToken && (
            <div className="flex items-center">
              <select
                value={filterEmail || ''}
                onChange={(e) => setFilterEmail(e.target.value || undefined)}
                className="bg-transparent text-xs text-text-secondary focus:outline-none cursor-pointer text-right"
              >
                <option className="bg-surface-200" value="">All Accounts</option>
                <option className="bg-surface-200" value={userEmail}>{userEmail}</option>
                <option className="bg-surface-200" value="anurag@team.zeexai.com">anurag@team.zeexai.com</option>
              </select>
            </div>
          )}
        </div>

        {/* Thread list content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-brand-500 mb-2" />
              <span className="text-xs text-text-secondary">Loading...</span>
            </div>
          )}

          {error && (
            <div className="p-4">
              <div className="text-sm text-danger flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>Failed to load: {(error as Error).message}</span>
              </div>
            </div>
          )}

          {!hasGoogleToken && !isLoading && (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <Mail className="h-10 w-10 text-text-muted mb-4" />
              <p className="text-sm">Connect your Gmail account to view emails.</p>
            </div>
          )}

          {hasGoogleToken && !isLoading && !error && filteredThreads?.length === 0 && (
            <div className="p-8 text-center text-sm text-text-muted">
              No conversations found.
            </div>
          )}

          {/* Thread list */}
          <div className="flex flex-col">
            {filteredThreads?.map((thread) => {
              const isSelected = selectedThread?.id === thread.id
              return (
                <button
                  key={thread.id}
                  onClick={() => setSelectedThread(thread)}
                  className={`
                    flex flex-col items-start w-full px-4 py-3 border-b border-border text-left
                    ${isSelected ? 'bg-brand-500/10' : 'hover:bg-surface-100/50 bg-surface-50'}
                  `}
                >
                  <div className="flex items-center justify-between w-full mb-0.5">
                    <div className="flex items-center gap-2 overflow-hidden">
                      {/* Sender Name */}
                      <span className={`truncate text-sm ${!thread.is_read ? 'font-bold text-text-primary' : 'font-medium text-text-secondary'}`}>
                        {thread.from_name || thread.from_email}
                      </span>
                      {thread.message_count > 1 && (
                        <span className="text-xs text-text-muted shrink-0">
                          {thread.message_count}
                        </span>
                      )}
                    </div>
                    {/* Date */}
                    <span className={`text-xs shrink-0 pl-2 ${!thread.is_read ? 'font-bold text-text-primary' : 'text-text-muted'}`}>
                      {formatEmailDate(thread.date)}
                    </span>
                  </div>
                  
                  {/* Subject & Snippet */}
                  <div className="w-full flex items-baseline gap-1 truncate text-sm">
                    <span className={`${!thread.is_read ? 'font-bold text-text-primary' : 'font-medium text-text-secondary'}`}>
                      {thread.subject || '(no subject)'}
                    </span>
                    <span className="text-text-muted truncate">
                      - {thread.snippet}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ═══ THREAD DETAIL PANEL ═══ */}
      <div className="flex flex-1 flex-col bg-surface-0 relative h-full overflow-hidden">
        {selectedThread ? (
          <div className="flex flex-col h-full">
            {/* Header / Subject */}
            <div className="flex items-center gap-3 px-6 py-5">
              <button
                onClick={() => setSelectedThread(null)}
                className="p-2 -ml-2 rounded-full hover:bg-surface-200 text-text-muted lg:hidden"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-normal text-text-primary flex-1">
                {selectedThread.subject || '(no subject)'}
                <span className="ml-3 text-xs bg-surface-200 text-text-secondary px-1.5 py-0.5 rounded">
                  Inbox
                </span>
              </h2>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto px-6 pb-12">
              {selectedThread.messages.map((msg, i) => (
                <EmailMessage key={msg.gmail_message_id} email={msg} index={i} total={selectedThread.messages.length} />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-text-muted text-sm">
            No conversation selected
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Individual email message within a thread.
 */
function EmailMessage({ email, index, total }: { email: ParsedEmail; index: number; total: number }) {
  const [expanded, setExpanded] = useState(index === total - 1)

  return (
    <div className={`mb-2 ${expanded ? '' : 'border-b border-border pb-2'}`}>
      {/* Collapsed view is just the sender line */}
      {!expanded ? (
        <button
          onClick={() => setExpanded(true)}
          className="flex w-full items-center justify-between py-2 text-sm hover:bg-surface-50 cursor-pointer text-left"
        >
          <div className="flex items-center gap-3 truncate">
            <span className="font-bold text-text-primary truncate">{email.from_name || email.from_email}</span>
            <span className="text-text-muted truncate">{email.snippet}</span>
          </div>
          <span className="text-xs text-text-muted shrink-0 pl-4">{formatEmailDate(email.gmail_date)}</span>
        </button>
      ) : (
        /* Expanded view */
        <div className="pt-4 pb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-3">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white ${getAvatarColor(email.from_email)}`}>
                {getInitials(email.from_name || email.from_email)}
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-bold text-text-primary">{email.from_name || email.from_email}</span>
                  <span className="text-xs text-text-muted">&lt;{email.from_email}&gt;</span>
                </div>
                <div className="text-xs text-text-muted mt-0.5">
                  to {email.to_emails.join(', ')}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-text-muted">
              <span className="text-xs">{formatEmailDate(email.gmail_date)}</span>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    useAppStore.getState().openReply({
                      threadId: email.gmail_thread_id,
                      messageId: email.gmail_message_id,
                      to: email.from_email,
                      subject: email.subject,
                    })
                  }}
                  className="p-1.5 rounded-full hover:bg-surface-200" title="Reply"
                >
                  <CornerUpLeft className="h-4 w-4" />
                </button>
                <button className="p-1.5 rounded-full hover:bg-surface-200" title="Star">
                  <Star className="h-4 w-4" />
                </button>
                <button className="p-1.5 rounded-full hover:bg-surface-200" title="More">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="pl-12">
            {email.body_html ? (
              <div
                className="text-sm text-text-primary overflow-hidden
                  [&_a]:text-brand-400 [&_a]:underline
                  [&_img]:max-w-full
                  [&_blockquote]:border-l-2 [&_blockquote]:border-surface-400 [&_blockquote]:pl-3 [&_blockquote]:text-text-secondary
                "
                dangerouslySetInnerHTML={{ __html: email.body_html }}
              />
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-text-primary font-sans leading-relaxed">
                {email.body_text || email.snippet}
              </pre>
            )}
          </div>
          
          {/* Quick reply buttons (visual only for now) */}
          {index === total - 1 && (
            <div className="pl-12 mt-6">
              <div className="flex gap-2">
                <button
                  onClick={() => useAppStore.getState().openReply({
                    threadId: email.gmail_thread_id,
                    messageId: email.gmail_message_id,
                    to: email.from_email,
                    subject: email.subject,
                  })}
                  className="px-5 py-2 border border-border text-text-primary rounded-full text-sm font-medium hover:bg-surface-100 transition-colors flex items-center gap-2"
                >
                  <CornerUpLeft className="h-4 w-4" />
                  Reply
                </button>
                <button className="px-5 py-2 border border-border text-text-primary rounded-full text-sm font-medium hover:bg-surface-100 transition-colors flex items-center gap-2">
                  Forward
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
