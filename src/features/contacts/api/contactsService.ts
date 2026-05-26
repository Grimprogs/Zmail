/**
 * contactsService — Extract and manage contacts from Gmail threads
 */

import type { ParsedEmail } from '@/features/mail/api/gmailService'

export interface Contact {
  email: string
  name: string
  category: string
  lastEmailed: string
  emailCount: number
}

/**
 * Extract unique contacts from parsed email threads.
 * Scans all from/to/cc addresses and deduplicates.
 */
export function extractContactsFromThreads(
  threads: { messages: ParsedEmail[] }[],
  ownEmails: string[] = []
): Contact[] {
  const contactMap = new Map<string, Contact>()

  for (const thread of threads) {
    for (const msg of thread.messages) {
      // Collect all addresses from this message
      const addresses = [
        { email: msg.from_email, name: msg.from_name },
        ...msg.to_emails.map(e => ({ email: e, name: '' })),
        ...msg.cc_emails.map(e => ({ email: e, name: '' })),
      ]

      for (const addr of addresses) {
        const email = addr.email.toLowerCase().trim()
        if (!email || ownEmails.includes(email)) continue

        const existing = contactMap.get(email)
        if (existing) {
          existing.emailCount++
          if (msg.gmail_date > existing.lastEmailed) {
            existing.lastEmailed = msg.gmail_date
          }
          // Update name if we find one
          if (addr.name && !existing.name) {
            existing.name = addr.name
          }
        } else {
          contactMap.set(email, {
            email,
            name: addr.name || '',
            category: categorizeContact(email),
            lastEmailed: msg.gmail_date,
            emailCount: 1,
          })
        }
      }
    }
  }

  // Sort by email count (most frequent first)
  return Array.from(contactMap.values()).sort((a, b) => b.emailCount - a.emailCount)
}

/**
 * Basic auto-categorization based on email domain patterns.
 */
function categorizeContact(email: string): string {
  const domain = email.split('@')[1]?.toLowerCase() || ''

  if (domain.includes('zeexai') || domain.includes('team.zeexai')) return 'Internal'
  if (domain.includes('gmail') || domain.includes('yahoo') || domain.includes('outlook') || domain.includes('hotmail')) return 'Personal'
  if (domain.includes('gov')) return 'Government'
  if (domain.includes('edu') || domain.includes('ac.in') || domain.includes('nit') || domain.includes('iit')) return 'Education'
  return 'Business'
}
