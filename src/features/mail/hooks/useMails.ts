/**
 * ============================================================
 * MAIL HOOKS — src/features/mail/hooks/useMails.ts
 * ============================================================
 *
 * WHAT: TanStack Query hooks for fetching and managing emails.
 *
 * WHY TANSTACK QUERY (not plain useState + fetch)?
 * - Automatic caching: switch pages → data is instant (no re-fetch)
 * - Background refetching: data stays fresh without manual polling
 * - Loading/error states: built-in, no manual tracking
 * - Deduplication: multiple components using same query → ONE request
 * - Pagination: built-in cursor/page management
 *
 * PATTERN:
 * useQuery({ queryKey, queryFn }) → { data, isLoading, error, refetch }
 *
 * queryKey = unique identifier for cached data (like a cache key)
 * queryFn  = async function that fetches the data
 *
 * When queryKey changes → TanStack auto-refetches.
 * ============================================================
 */

import { useQuery } from '@tanstack/react-query'
import {
  fetchAndParseInbox,
  fetchGmailThread,
  parseGmailMessage,
  type ParsedEmail,
} from '@/features/mail/api/gmailService'

/**
 * Fetch inbox threads with parsed messages.
 * Returns array of threads, each containing array of parsed emails.
 */
export function useInbox(enabled: boolean = true, filterEmail?: string, searchQuery?: string) {
  // Build Gmail search query
  // searchQuery overrides everything (from global search bar)
  // filterEmail adds 'to:email' filter
  const query = searchQuery
    ? searchQuery
    : filterEmail
      ? `in:inbox to:${filterEmail}`
      : 'in:inbox'

  return useQuery({
    queryKey: ['inbox', filterEmail || 'all', searchQuery || ''],
    queryFn: async () => {
      const threads = await fetchAndParseInbox(25, query)
      // Flatten to a list of "thread summaries"
      return threads.map(messages => {
        const latest = messages[0] // Most recent message in thread
        const oldest = messages[messages.length - 1]
        return {
          id: latest.gmail_thread_id,
          subject: oldest.subject || latest.subject,
          snippet: latest.snippet,
          from_name: oldest.from_name || oldest.from_email,
          from_email: oldest.from_email,
          date: latest.gmail_date,
          is_read: messages.every(m => m.is_read),
          is_starred: false,
          message_count: messages.length,
          messages,
          label_ids: latest.label_ids,
          participants: [...new Set(messages.map(m => m.from_email))],
        }
      })
    },
    enabled,
    staleTime: 60 * 1000, // Fresh for 1 minute
    retry: 1,
  })
}

export interface ThreadSummary {
  id: string
  subject: string
  snippet: string
  from_name: string
  from_email: string
  date: string
  is_read: boolean
  is_starred: boolean
  message_count: number
  messages: ParsedEmail[]
  label_ids: string[]
  participants: string[]
}

/**
 * Fetch a single thread with all messages.
 */
export function useThread(threadId: string | null) {
  return useQuery({
    queryKey: ['thread', threadId],
    queryFn: async () => {
      if (!threadId) return null
      const thread = await fetchGmailThread(threadId)
      return {
        id: threadId,
        messages: thread.messages?.map(parseGmailMessage) || [],
      }
    },
    enabled: !!threadId,
    staleTime: 2 * 60 * 1000,
  })
}

/**
 * Fetch sent emails.
 */
export function useSentMails(enabled: boolean = true) {
  return useQuery({
    queryKey: ['sent'],
    queryFn: async () => {
      const threads = await fetchAndParseInbox(25, 'in:sent')
      return threads.map(messages => {
        const latest = messages[0]
        return {
          id: latest.gmail_thread_id,
          subject: latest.subject,
          snippet: latest.snippet,
          from_name: latest.from_name || latest.from_email,
          from_email: latest.from_email,
          to_emails: latest.to_emails,
          date: latest.gmail_date,
          is_read: true,
          is_starred: false,
          message_count: messages.length,
          messages,
          label_ids: latest.label_ids,
          participants: [...new Set(messages.map(m => m.from_email))],
        }
      })
    },
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  })
}

/**
 * Fetch starred emails.
 */
export function useStarredMails(enabled: boolean = true) {
  return useQuery({
    queryKey: ['starred'],
    queryFn: async () => {
      const threads = await fetchAndParseInbox(25, 'is:starred')
      return threads.map(messages => {
        const latest = messages[0]
        const oldest = messages[messages.length - 1]
        return {
          id: latest.gmail_thread_id,
          subject: oldest.subject || latest.subject,
          snippet: latest.snippet,
          from_name: oldest.from_name || oldest.from_email,
          from_email: oldest.from_email,
          date: latest.gmail_date,
          is_read: messages.every(m => m.is_read),
          is_starred: true,
          message_count: messages.length,
          messages,
          label_ids: latest.label_ids,
          participants: [...new Set(messages.map(m => m.from_email))],
        }
      })
    },
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  })
}

/**
 * Fetch draft emails.
 */
export function useDrafts(enabled: boolean = true) {
  return useQuery({
    queryKey: ['drafts'],
    queryFn: async () => {
      const threads = await fetchAndParseInbox(25, 'in:drafts')
      return threads.map(messages => {
        const latest = messages[0]
        return {
          id: latest.gmail_thread_id,
          subject: latest.subject || '(no subject)',
          snippet: latest.snippet,
          from_name: latest.from_name || latest.from_email,
          from_email: latest.from_email,
          to_emails: latest.to_emails,
          date: latest.gmail_date,
          is_read: true,
          is_starred: false,
          message_count: messages.length,
          messages,
          label_ids: latest.label_ids,
          participants: [...new Set(messages.map(m => m.from_email))],
        }
      })
    },
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  })
}
