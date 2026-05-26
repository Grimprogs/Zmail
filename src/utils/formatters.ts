/**
 * ============================================================
 * DATE FORMATTERS — src/utils/formatters.ts
 * ============================================================
 *
 * WHAT: Helper functions for formatting dates, email addresses, etc.
 *
 * WHY separate file?
 * - Reusable across ALL components
 * - Easy to test independently
 * - Single source of truth for formatting logic
 * ============================================================
 */

/**
 * Format a date for email display.
 * - Today: "2:30 PM"
 * - This week: "Mon"
 * - This year: "Jan 15"
 * - Older: "Jan 15, 2024"
 */
export function formatEmailDate(dateStr: string | Date): string {
  const date = new Date(dateStr)
  const now = new Date()

  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }

  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'short' })
  }

  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/**
 * Get initials from a name (for avatars).
 * "Anu Sharma" → "AS"
 * "john@gmail.com" → "J"
 */
export function getInitials(nameOrEmail: string): string {
  if (!nameOrEmail) return '?'

  // If it's an email, use the part before @
  const name = nameOrEmail.includes('@')
    ? nameOrEmail.split('@')[0]
    : nameOrEmail

  const parts = name.split(/[\s._-]+/)
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}

/**
 * Truncate text with ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '…'
}

/**
 * Format a number with commas.
 * 1234567 → "1,234,567"
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US')
}
