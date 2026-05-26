/**
 * useContacts — Hook that extracts contacts from inbox threads
 */

import { useMemo } from 'react'
import { useInbox } from '@/features/mail/hooks/useMails'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { extractContactsFromThreads, type Contact } from '@/features/contacts/api/contactsService'

export function useContacts() {
  const { session, user } = useAuth()
  const hasToken = !!session?.provider_token
  const { data: threads, isLoading, error } = useInbox(hasToken)

  const ownEmails = useMemo(() => {
    const emails = [user?.email || ''].filter(Boolean)
    emails.push('anurag@team.zeexai.com')
    return emails
  }, [user?.email])

  const contacts = useMemo(() => {
    if (!threads) return []
    return extractContactsFromThreads(
      threads.map(t => ({ messages: t.messages })),
      ownEmails
    )
  }, [threads, ownEmails])

  return { contacts, isLoading, error }
}

export type { Contact }
