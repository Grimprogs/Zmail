/**
 * ComposeModal — Gmail-style compose card pinned to bottom-right
 */

import { useState, useEffect, useRef } from 'react'
import { X, Minus, Maximize2, Send, Paperclip, Loader2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useCompose } from '@/features/mail/hooks/useCompose'

export default function ComposeModal() {
  const { composeOpen, composeReplyTo, closeCompose } = useAppStore()
  const { mutate: sendEmail, isPending, isSuccess, isError, error, reset } = useCompose()

  const [to, setTo] = useState('')
  const [cc, setCc] = useState('')
  const [bcc, setBcc] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [showCc, setShowCc] = useState(false)
  const [showBcc, setShowBcc] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [sent, setSent] = useState(false)

  const toRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Pre-fill for replies
  useEffect(() => {
    if (composeOpen) {
      reset()
      setSent(false)
      if (composeReplyTo) {
        setTo(composeReplyTo.to)
        setSubject(composeReplyTo.subject.startsWith('Re:') ? composeReplyTo.subject : `Re: ${composeReplyTo.subject}`)
        setBody('')
        setTimeout(() => bodyRef.current?.focus(), 100)
      } else {
        setTo('')
        setCc('')
        setBcc('')
        setSubject('')
        setBody('')
        setShowCc(false)
        setShowBcc(false)
        setMinimized(false)
        setTimeout(() => toRef.current?.focus(), 100)
      }
    }
  }, [composeOpen, composeReplyTo, reset])

  // Auto-close after successful send
  useEffect(() => {
    if (isSuccess && !sent) {
      setSent(true)
      setTimeout(() => {
        closeCompose()
      }, 1500)
    }
  }, [isSuccess, sent, closeCompose])

  if (!composeOpen) return null

  const handleSend = () => {
    if (!to.trim()) return
    sendEmail({
      to: to.trim(),
      subject: subject.trim(),
      body: body || '<p></p>',
      cc: cc.trim() || undefined,
      bcc: bcc.trim() || undefined,
      threadId: composeReplyTo?.threadId,
      inReplyTo: composeReplyTo?.messageId,
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSend()
    }
  }

  // Minimized state — just show the title bar
  if (minimized) {
    return (
      <div className="fixed bottom-0 right-6 z-50 w-[280px] rounded-t-lg bg-surface-200 border border-border border-b-0 shadow-lg cursor-pointer"
        onClick={() => setMinimized(false)}
      >
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="text-sm font-medium text-text-primary truncate">
            {composeReplyTo ? 'Reply' : 'New Message'}
          </span>
          <div className="flex items-center gap-1">
            <button onClick={(e) => { e.stopPropagation(); setMinimized(false) }} className="p-1 rounded hover:bg-surface-300">
              <Maximize2 className="h-3.5 w-3.5 text-text-muted" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); closeCompose() }} className="p-1 rounded hover:bg-surface-300">
              <X className="h-3.5 w-3.5 text-text-muted" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-0 right-6 z-50 w-[520px] flex flex-col rounded-t-xl bg-surface-100 border border-border border-b-0 shadow-2xl max-h-[80vh]">
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-200 rounded-t-xl border-b border-border cursor-move">
        <span className="text-sm font-medium text-text-primary">
          {composeReplyTo ? 'Reply' : 'New Message'}
        </span>
        <div className="flex items-center gap-1">
          <button onClick={() => setMinimized(true)} className="p-1 rounded hover:bg-surface-300" title="Minimize">
            <Minus className="h-3.5 w-3.5 text-text-muted" />
          </button>
          <button onClick={closeCompose} className="p-1 rounded hover:bg-surface-300" title="Close">
            <X className="h-3.5 w-3.5 text-text-muted" />
          </button>
        </div>
      </div>

      {/* Success banner */}
      {sent && (
        <div className="px-4 py-3 bg-success/10 text-success text-sm font-medium">
          ✓ Message sent successfully
        </div>
      )}

      {/* Error banner */}
      {isError && (
        <div className="px-4 py-2 bg-danger/10 text-danger text-xs">
          Failed to send: {(error as Error)?.message || 'Unknown error'}
        </div>
      )}

      {/* Fields */}
      <div className="flex-1 overflow-y-auto" onKeyDown={handleKeyDown}>
        {/* To */}
        <div className="flex items-center border-b border-border px-4">
          <label className="text-sm text-text-muted w-10 shrink-0">To</label>
          <input
            ref={toRef}
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="flex-1 bg-transparent py-2.5 text-sm text-text-primary focus:outline-none placeholder:text-text-muted"
            placeholder="recipient@example.com"
          />
          <div className="flex gap-2 text-xs text-text-muted">
            {!showCc && <button onClick={() => setShowCc(true)} className="hover:text-text-secondary">Cc</button>}
            {!showBcc && <button onClick={() => setShowBcc(true)} className="hover:text-text-secondary">Bcc</button>}
          </div>
        </div>

        {/* Cc */}
        {showCc && (
          <div className="flex items-center border-b border-border px-4">
            <label className="text-sm text-text-muted w-10 shrink-0">Cc</label>
            <input
              type="email"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              className="flex-1 bg-transparent py-2.5 text-sm text-text-primary focus:outline-none"
            />
          </div>
        )}

        {/* Bcc */}
        {showBcc && (
          <div className="flex items-center border-b border-border px-4">
            <label className="text-sm text-text-muted w-10 shrink-0">Bcc</label>
            <input
              type="email"
              value={bcc}
              onChange={(e) => setBcc(e.target.value)}
              className="flex-1 bg-transparent py-2.5 text-sm text-text-primary focus:outline-none"
            />
          </div>
        )}

        {/* Subject */}
        <div className="flex items-center border-b border-border px-4">
          <label className="text-sm text-text-muted w-16 shrink-0">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="flex-1 bg-transparent py-2.5 text-sm text-text-primary focus:outline-none"
            placeholder="Subject"
          />
        </div>

        {/* Body */}
        <textarea
          ref={bodyRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full flex-1 resize-none bg-transparent p-4 text-sm text-text-primary focus:outline-none min-h-[200px]"
          placeholder="Compose email..."
        />
      </div>

      {/* Bottom toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <div className="flex items-center gap-2">
          <button
            onClick={handleSend}
            disabled={!to.trim() || isPending || sent}
            className="flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {isPending ? 'Sending...' : 'Send'}
          </button>
        </div>

        <div className="flex items-center gap-2 text-text-muted">
          <button className="p-2 rounded-full hover:bg-surface-200" title="Attach files">
            <Paperclip className="h-4 w-4" />
          </button>
          <button onClick={closeCompose} className="p-2 rounded-full hover:bg-surface-200" title="Discard">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
