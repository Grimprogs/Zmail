/**
 * CONTACTS PAGE — Real contacts extracted from Gmail threads
 */

import { useState, useMemo } from 'react'
import { Users, Search, Loader2, Mail } from 'lucide-react'
import { useContacts, type Contact } from '@/features/contacts/hooks/useContacts'
import { getInitials } from '@/utils/formatters'

const CATEGORIES = ['All', 'Internal', 'Business', 'Personal', 'Education', 'Government']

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

export default function ContactsPage() {
  const { contacts, isLoading } = useContacts()
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let result = contacts
    if (activeCategory !== 'All') {
      result = result.filter(c => c.category === activeCategory)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(c => c.email.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
    }
    return result
  }, [contacts, activeCategory, search])

  return (
    <div className="flex flex-col h-full bg-surface-0 text-text-primary">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Contacts</h2>
          <p className="text-xs text-text-muted mt-0.5">
            {contacts.length} contacts auto-extracted from your emails
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 px-6 py-3 border-b border-border">
        <div className="flex items-center gap-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-brand-600/10 text-brand-400'
                  : 'text-text-muted hover:bg-surface-200 hover:text-text-secondary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            className="h-9 w-full rounded-lg border border-border bg-surface-100 pl-9 pr-4 text-sm text-text-primary placeholder-text-muted focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-brand-500 mb-2" />
            <span className="text-xs text-text-secondary">Loading contacts from inbox...</span>
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center p-8 text-center py-20">
            <Users className="h-10 w-10 text-text-muted mb-4" />
            <p className="text-sm text-text-muted">
              {search ? 'No contacts match your search.' : 'No contacts found. Connect Gmail to auto-extract contacts.'}
            </p>
          </div>
        )}

        {/* Contact grid */}
        {!isLoading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 p-6">
            {filtered.map(contact => (
              <ContactCard key={contact.email} contact={contact} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ContactCard({ contact }: { contact: Contact }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-50 p-4 hover:bg-surface-100 transition-colors cursor-pointer">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(contact.email)}`}>
        {getInitials(contact.name || contact.email)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-primary truncate">
          {contact.name || contact.email.split('@')[0]}
        </p>
        <p className="text-xs text-text-muted truncate">{contact.email}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface-200 text-text-secondary">
            {contact.category}
          </span>
          <span className="text-[10px] text-text-muted flex items-center gap-0.5">
            <Mail className="h-3 w-3" /> {contact.emailCount}
          </span>
        </div>
      </div>
    </div>
  )
}
