/**
 * Real Sent, Starred, Drafts, Labels, Logs pages
 * Sent/Starred/Drafts pull real Gmail data.
 * Labels and Logs remain placeholders.
 */

import { useState } from 'react'
import { Send, Star, FileText, Loader2, AlertCircle, ArrowLeft } from 'lucide-react'
import { useSentMails, useStarredMails, useDrafts, type ThreadSummary } from '@/features/mail/hooks/useMails'
import { useAuth } from '@/features/auth/hooks/useAuth'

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

// ─── Reusable mail list page ───────────────────────────────

interface MailListPageProps {
  title: string
  threads: ThreadSummary[] | undefined
  isLoading: boolean
  error: Error | null
  refetch: () => void
  isFetching: boolean
  emptyMessage: string
  emptyIcon: React.ElementType
  showTo?: boolean // Show "To:" instead of "From:" (for Sent)
}

function MailListPage({ title, threads, isLoading, error, refetch, isFetching, emptyMessage, emptyIcon: EmptyIcon, showTo }: MailListPageProps) {
  const [selectedThread, setSelectedThread] = useState<ThreadSummary | null>(null)

  return (
    <div className="flex h-full bg-surface-0 text-text-primary">
      {/* Thread list */}
      <div className={`${selectedThread ? 'hidden lg:flex' : 'flex'} w-full lg:w-[350px] xl:w-[400px] flex-col border-r border-border bg-surface-50`}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="text-sm font-medium text-text-primary">{title}</span>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-1.5 rounded-full hover:bg-surface-200 text-text-secondary disabled:opacity-50"
          >
            <Send className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-brand-500 mb-2" />
              <span className="text-xs text-text-secondary">Loading...</span>
            </div>
          )}

          {error && (
            <div className="p-4 text-sm text-danger flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>{(error as Error).message}</span>
            </div>
          )}

          {!isLoading && !error && (!threads || threads.length === 0) && (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <EmptyIcon className="h-10 w-10 text-text-muted mb-4" />
              <p className="text-sm text-text-muted">{emptyMessage}</p>
            </div>
          )}

          <div className="flex flex-col">
            {threads?.map((thread) => {
              const isSelected = selectedThread?.id === thread.id
              return (
                <button
                  key={thread.id}
                  onClick={() => setSelectedThread(thread)}
                  className={`flex flex-col items-start w-full px-4 py-3 border-b border-border text-left ${isSelected ? 'bg-brand-500/10' : 'hover:bg-surface-100/50'}`}
                >
                  <div className="flex items-center justify-between w-full mb-0.5">
                    <span className="truncate text-sm font-medium text-text-primary">
                      {showTo ? `To: ${(thread as any).to_emails?.[0] || 'unknown'}` : (thread.from_name || thread.from_email)}
                      {thread.message_count > 1 && <span className="text-xs text-text-muted ml-1">{thread.message_count}</span>}
                    </span>
                    <span className="text-xs text-text-muted shrink-0 pl-2">{formatEmailDate(thread.date)}</span>
                  </div>
                  <div className="w-full flex items-baseline gap-1 truncate text-sm">
                    <span className="font-medium text-text-secondary">{thread.subject || '(no subject)'}</span>
                    <span className="text-text-muted truncate">- {thread.snippet}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Detail panel */}
      <div className="flex flex-1 flex-col bg-surface-0">
        {selectedThread ? (
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-3 px-6 py-5">
              <button onClick={() => setSelectedThread(null)} className="p-2 -ml-2 rounded-full hover:bg-surface-200 text-text-muted lg:hidden">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-normal text-text-primary flex-1">{selectedThread.subject}</h2>
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-12">
              {selectedThread.messages.map((msg, i) => (
                <MailMessage key={msg.gmail_message_id} email={msg} index={i} total={selectedThread.messages.length} />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-text-muted text-sm">
            Select a message to read
          </div>
        )}
      </div>
    </div>
  )
}

function MailMessage({ email, index, total }: { email: ParsedEmail; index: number; total: number }) {
  const [expanded, setExpanded] = useState(index === total - 1)
  
  if (!expanded) {
    return (
      <button onClick={() => setExpanded(true)} className="flex w-full items-center justify-between py-2 text-sm hover:bg-surface-50 cursor-pointer text-left border-b border-border mb-2">
        <div className="flex items-center gap-3 truncate">
          <span className="font-bold text-text-primary truncate">{email.from_name || email.from_email}</span>
          <span className="text-text-muted truncate">{email.snippet}</span>
        </div>
        <span className="text-xs text-text-muted shrink-0 pl-4">{formatEmailDate(email.gmail_date)}</span>
      </button>
    )
  }

  return (
    <div className="pt-4 pb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white ${getAvatarColor(email.from_email)}`}>
            {getInitials(email.from_name || email.from_email)}
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold text-text-primary">{email.from_name || email.from_email}</span>
              <span className="text-xs text-text-muted">&lt;{email.from_email}&gt;</span>
            </div>
            <div className="text-xs text-text-muted mt-0.5">to {email.to_emails.join(', ')}</div>
          </div>
        </div>
        <span className="text-xs text-text-muted">{formatEmailDate(email.gmail_date)}</span>
      </div>
      <div className="pl-12">
        {email.body_html ? (
          <div className="text-sm text-text-primary overflow-hidden [&_a]:text-brand-400 [&_a]:underline [&_img]:max-w-full [&_blockquote]:border-l-2 [&_blockquote]:border-surface-400 [&_blockquote]:pl-3 [&_blockquote]:text-text-secondary"
            dangerouslySetInnerHTML={{ __html: email.body_html }} />
        ) : (
          <pre className="whitespace-pre-wrap text-sm text-text-primary font-sans leading-relaxed">{email.body_text || email.snippet}</pre>
        )}
      </div>
    </div>
  )
}

// ─── Page Exports ──────────────────────────────────────────

export function SentPage() {
  const { session } = useAuth()
  const hasToken = !!session?.provider_token
  const { data, isLoading, error, refetch, isFetching } = useSentMails(hasToken)

  return (
    <MailListPage
      title="Sent Mail"
      threads={data as any}
      isLoading={isLoading}
      error={error as Error | null}
      refetch={refetch}
      isFetching={isFetching}
      emptyMessage="No sent emails yet."
      emptyIcon={Send}
      showTo
    />
  )
}

export function StarredPage() {
  const { session } = useAuth()
  const hasToken = !!session?.provider_token
  const { data, isLoading, error, refetch, isFetching } = useStarredMails(hasToken)

  return (
    <MailListPage
      title="Starred"
      threads={data as any}
      isLoading={isLoading}
      error={error as Error | null}
      refetch={refetch}
      isFetching={isFetching}
      emptyMessage="No starred emails."
      emptyIcon={Star}
    />
  )
}

export function DraftsPage() {
  const { session } = useAuth()
  const hasToken = !!session?.provider_token
  const { data, isLoading, error, refetch, isFetching } = useDrafts(hasToken)

  return (
    <MailListPage
      title="Drafts"
      threads={data as any}
      isLoading={isLoading}
      error={error as Error | null}
      refetch={refetch}
      isFetching={isFetching}
      emptyMessage="No drafts."
      emptyIcon={FileText}
    />
  )
}

