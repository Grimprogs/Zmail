/**
 * useCompose — TanStack Mutation for sending emails via Gmail API
 */

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sendGmailEmail } from '@/features/mail/api/gmailService'

interface ComposeParams {
  to: string
  subject: string
  body: string
  cc?: string
  bcc?: string
  threadId?: string
  inReplyTo?: string
}

export function useCompose() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: ComposeParams) => sendGmailEmail(params),
    onSuccess: () => {
      // Invalidate inbox + sent queries so fresh data loads
      queryClient.invalidateQueries({ queryKey: ['inbox'] })
      queryClient.invalidateQueries({ queryKey: ['sent'] })
    },
  })
}
