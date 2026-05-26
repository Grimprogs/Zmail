/**
 * ============================================================
 * SUPABASE CLIENT — src/config/supabase.ts
 * ============================================================
 *
 * WHAT: Creates a single Supabase client instance for the whole app.
 *
 * WHY:
 * - Supabase client manages auth tokens, real-time subscriptions, and API calls
 * - We create ONE instance and reuse it everywhere (Singleton pattern)
 * - Environment variables keep secrets out of source code
 *
 * REACT CONCEPT: This is NOT a component — it's a plain TypeScript module.
 * Components import and use this client via hooks.
 *
 * SECURITY: The "anon key" is safe to expose in frontend code.
 * It's a PUBLIC key that only works with Row Level Security (RLS) policies.
 * The real security comes from RLS rules in your database.
 * ============================================================
 */

import { createClient } from '@supabase/supabase-js'

// Vite exposes env vars prefixed with VITE_ to the frontend
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ Supabase URL or Anon Key is missing! ' +
    'Create a .env.local file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
  )
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      // Persist session in localStorage so user stays logged in on refresh
      persistSession: true,
      // Auto-refresh the JWT before it expires
      autoRefreshToken: true,
    },
  }
)
