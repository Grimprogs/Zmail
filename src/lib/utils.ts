/**
 * ============================================================
 * UTILITY: cn() — Class Name Merger
 * ============================================================
 *
 * WHAT: Merges Tailwind class names intelligently.
 *
 * WHY:
 * - Tailwind classes can conflict (e.g., "p-2" and "p-4")
 * - clsx combines conditional classes: clsx('base', isActive && 'active')
 * - twMerge resolves conflicts: twMerge('p-2', 'p-4') → 'p-4'
 * - cn() combines both: conditional + conflict-free class strings
 *
 * This is the same utility used by shadcn/ui internally.
 * ============================================================
 */

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
