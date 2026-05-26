/**
 * ============================================================
 * GMAIL SERVICE — src/features/mail/api/gmailService.ts
 * ============================================================
 *
 * WHAT: Functions that talk to Gmail API through Supabase Edge Functions.
 *
 * ARCHITECTURE (WHY THIS MATTERS):
 *
 *   Browser (React)  →  Supabase Edge Function  →  Gmail API
 *                              ↕
 *                     Supabase PostgreSQL
 *                     (tokens stored here)
 *
 * WHY NOT CALL GMAIL API DIRECTLY FROM BROWSER?
 * 1. OAuth tokens would be visible in browser DevTools → HUGE security risk
 * 2. Token refresh logic is complex → better handled server-side
 * 3. CORS: Gmail API may block browser-origin requests
 * 4. Rate limiting: server-side gives you more control
 *
 * FOR NOW: We call Gmail API via Supabase Edge Functions.
 * The Edge Functions read tokens from the DB, refresh if needed,
 * and proxy the request to Gmail.
 *
 * FALLBACK: Until Edge Functions are deployed, we provide a
 * "direct mode" that uses the provider_token from the Supabase session.
 * This is less secure but works for local development.
 * ============================================================
 */

import { supabase } from '@/config/supabase'

// ─── Types ──────────────────────────────────────────────────

export interface GmailThread {
  id: string
  historyId: string
  messages?: GmailMessage[]
}

export interface GmailMessage {
  id: string
  threadId: string
  labelIds: string[]
  snippet: string
  internalDate: string
  payload: {
    mimeType: string
    headers: Array<{ name: string; value: string }>
    body?: { data?: string; size: number }
    parts?: Array<{
      mimeType: string
      body?: { data?: string; size: number }
      parts?: Array<{
        mimeType: string
        body?: { data?: string; size: number }
      }>
    }>
  }
}

export interface ParsedEmail {
  gmail_message_id: string
  gmail_thread_id: string
  from_email: string
  from_name: string
  to_emails: string[]
  cc_emails: string[]
  subject: string
  body_text: string
  body_html: string
  snippet: string
  gmail_date: string
  label_ids: string[]
  is_read: boolean
  is_sent: boolean
  has_attachments: boolean
}

// ─── Helper: Parse email headers ────────────────────────────

function getHeader(headers: Array<{ name: string; value: string }>, name: string): string {
  return headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || ''
}

function parseEmailAddress(raw: string): { name: string; email: string } {
  const match = raw.match(/^(.+?)\s*<(.+?)>$/)
  if (match) return { name: match[1].replace(/"/g, '').trim(), email: match[2].trim() }
  return { name: '', email: raw.trim() }
}

function parseAddressList(raw: string): string[] {
  if (!raw) return []
  return raw.split(',').map(addr => {
    const parsed = parseEmailAddress(addr.trim())
    return parsed.email
  }).filter(Boolean)
}

/**
 * Decode base64url encoded email body.
 * Gmail uses URL-safe base64 (replaces + with -, / with _).
 */
function decodeBase64Url(data: string): string {
  try {
    const base64 = data.replace(/-/g, '+').replace(/_/g, '/')
    return atob(base64)
  } catch {
    return ''
  }
}

/**
 * Extract text/html body from Gmail message payload.
 * Gmail messages can be nested (multipart/mixed → multipart/alternative → text/html).
 */
function extractBody(payload: GmailMessage['payload']): { text: string; html: string } {
  let text = ''
  let html = ''

  // Simple message (not multipart)
  if (payload.body?.data) {
    const decoded = decodeBase64Url(payload.body.data)
    if (payload.mimeType === 'text/plain') text = decoded
    if (payload.mimeType === 'text/html') html = decoded
    return { text, html }
  }

  // Multipart message — recursively search parts
  function searchParts(parts?: typeof payload.parts) {
    if (!parts) return
    for (const part of parts) {
      if (part.body?.data) {
        const decoded = decodeBase64Url(part.body.data)
        if (part.mimeType === 'text/plain' && !text) text = decoded
        if (part.mimeType === 'text/html' && !html) html = decoded
      }
      if (part.parts) searchParts(part.parts as typeof payload.parts)
    }
  }
  searchParts(payload.parts)

  return { text, html }
}

// ─── Parse a raw Gmail message into our format ──────────────

export function parseGmailMessage(msg: GmailMessage): ParsedEmail {
  const headers = msg.payload.headers
  const from = parseEmailAddress(getHeader(headers, 'From'))
  const body = extractBody(msg.payload)

  return {
    gmail_message_id: msg.id,
    gmail_thread_id: msg.threadId,
    from_email: from.email,
    from_name: from.name,
    to_emails: parseAddressList(getHeader(headers, 'To')),
    cc_emails: parseAddressList(getHeader(headers, 'Cc')),
    subject: getHeader(headers, 'Subject') || '(no subject)',
    body_text: body.text,
    body_html: body.html,
    snippet: msg.snippet || '',
    gmail_date: new Date(parseInt(msg.internalDate)).toISOString(),
    label_ids: msg.labelIds || [],
    is_read: !msg.labelIds?.includes('UNREAD'),
    is_sent: msg.labelIds?.includes('SENT') || false,
    has_attachments: msg.payload.parts?.some(p => p.body?.size && p.body.size > 0 && p.mimeType !== 'text/plain' && p.mimeType !== 'text/html') || false,
  }
}

// ─── Gmail API calls (using provider_token from session) ────

/**
 * Get the Google access token from the current Supabase session.
 * This token is available when user signed in with Google OAuth.
 */
async function getGoogleToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.provider_token || null
}

/**
 * Fetch threads from Gmail inbox.
 * Returns a list of thread IDs + snippets.
 */
export async function fetchGmailThreads(
  maxResults: number = 20,
  query?: string,
  pageToken?: string
): Promise<{ threads: GmailThread[]; nextPageToken?: string }> {
  const token = await getGoogleToken()
  if (!token) throw new Error('No Google access token. Please sign in with Google.')

  const params = new URLSearchParams({
    maxResults: maxResults.toString(),
    ...(query && { q: query }),
    ...(pageToken && { pageToken }),
  })

  const { data, error } = await supabase.functions.invoke('gmail-proxy', {
    method: 'GET',
    headers: {
      'x-provider-token': token,
      'x-gmail-path': `/gmail/v1/users/me/threads?${params}`,
    },
  })

  if (error) {
    throw new Error(error.message || `Gmail API error`)
  }

  return {
    threads: data.threads || [],
    nextPageToken: data.nextPageToken,
  }
}

/**
 * Fetch a single thread with all its messages.
 */
export async function fetchGmailThread(threadId: string): Promise<GmailThread> {
  const token = await getGoogleToken()
  if (!token) throw new Error('No Google access token. Please sign in with Google.')

  const { data, error } = await supabase.functions.invoke('gmail-proxy', {
    method: 'GET',
    headers: {
      'x-provider-token': token,
      'x-gmail-path': `/gmail/v1/users/me/threads/${threadId}?format=full`,
    },
  })

  if (error) {
    throw new Error(error.message || `Gmail API error`)
  }

  return data
}

/**
 * Fetch multiple threads with full message details.
 * Fetches thread list first, then fetches each thread in parallel.
 */
export async function fetchAndParseInbox(
  maxResults: number = 20,
  query: string = 'in:inbox'
): Promise<ParsedEmail[][]> {
  // 1. Get thread list
  const { threads } = await fetchGmailThreads(maxResults, query)
  if (!threads?.length) return []

  // 2. Fetch each thread's full messages (in parallel, max 5 at a time)
  const batchSize = 5
  const allParsed: ParsedEmail[][] = []

  for (let i = 0; i < threads.length; i += batchSize) {
    const batch = threads.slice(i, i + batchSize)
    const results = await Promise.all(
      batch.map(t => fetchGmailThread(t.id))
    )
    for (const thread of results) {
      if (thread.messages) {
        allParsed.push(thread.messages.map(parseGmailMessage))
      }
    }
  }

  return allParsed
}

/**
 * Send an email via Gmail API.
 */
export async function sendGmailEmail(params: {
  to: string
  subject: string
  body: string
  cc?: string
  bcc?: string
  threadId?: string
  inReplyTo?: string
}): Promise<{ id: string; threadId: string }> {
  const token = await getGoogleToken()
  if (!token) throw new Error('No Google access token. Please sign in with Google.')

  // Build RFC 2822 email
  const headers = [
    `To: ${params.to}`,
    `Subject: ${params.subject}`,
    'Content-Type: text/html; charset=utf-8',
    `MIME-Version: 1.0`,
  ]
  if (params.cc) headers.push(`Cc: ${params.cc}`)
  if (params.bcc) headers.push(`Bcc: ${params.bcc}`)
  if (params.inReplyTo) {
    headers.push(`In-Reply-To: ${params.inReplyTo}`)
    headers.push(`References: ${params.inReplyTo}`)
  }

  const email = headers.join('\r\n') + '\r\n\r\n' + params.body

  // Base64url encode
  const raw = btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

  const body: Record<string, string> = { raw }
  if (params.threadId) body.threadId = params.threadId

  const { data, error } = await supabase.functions.invoke('gmail-proxy', {
    method: 'POST',
    headers: {
      'x-provider-token': token,
      'x-gmail-path': `/gmail/v1/users/me/messages/send`,
    },
    body,
  })

  if (error) {
    throw new Error(error.message || `Send failed`)
  }

  return data
}
