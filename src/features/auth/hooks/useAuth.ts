/**
 * ============================================================
 * AUTH HOOK — src/features/auth/hooks/useAuth.ts
 * ============================================================
 *
 * WHAT: The central authentication hook for the entire app.
 *
 * PROVIDES:
 * - user         → current logged-in user (or null)
 * - session      → current auth session (contains JWT)
 * - loading      → true while checking auth on first load
 * - signUp()     → create a new account
 * - signIn()     → login with email + password
 * - signInWithGoogle() → OAuth login via Google
 * - signOut()    → logout, clear session
 *
 * HOW SUPABASE AUTH WORKS:
 *
 * 1. User calls signUp/signIn → Supabase returns a SESSION
 * 2. Session contains a JWT (JSON Web Token) — a signed string
 *    that proves "this user is authenticated"
 * 3. JWT is stored in localStorage automatically (persistSession: true)
 * 4. On every page load, Supabase reads localStorage and restores the session
 * 5. JWT expires → Supabase auto-refreshes it using a refresh token
 *
 * REACT PATTERN: This is a "custom hook" — a function that starts with "use"
 * and can call other hooks (useState, useEffect). Any component can call
 * useAuth() to get the current user and auth methods.
 *
 * WHY onAuthStateChange?
 * - Supabase fires this event whenever auth state changes
 *   (login, logout, token refresh, tab focus)
 * - We listen to it and update our React state accordingly
 * - This keeps the UI in sync with the actual auth state
 * ============================================================
 */

import { useState, useEffect } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/config/supabase'

interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true, // Start as true — we don't know auth state yet
  })

  useEffect(() => {
    // 1. Get the current session on mount (reads from localStorage)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthState({
        user: session?.user ?? null,
        session,
        loading: false,
      })
    })

    // 2. Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAuthState({
          user: session?.user ?? null,
          session,
          loading: false,
        })
      }
    )

    // 3. Cleanup: unsubscribe when component unmounts
    return () => {
      subscription.unsubscribe()
    }
  }, []) // Empty dependency array = runs once on mount

  /**
   * Sign up with email and password.
   * Supabase sends a confirmation email by default.
   */
  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  /**
   * Sign in with email and password.
   */
  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  /**
   * Sign in with Google OAuth.
   *
   * HOW THIS WORKS:
   * 1. User clicks "Continue with Google"
   * 2. Browser redirects to Google's login page
   * 3. User approves → Google redirects back to our app
   * 4. Supabase catches the redirect and creates a session
   * 5. onAuthStateChange fires → UI updates
   *
   * IMPORTANT: We request 'offline' access_type so Google gives us
   * a refresh_token — needed for Gmail API access later (Phase 3).
   */
  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
        scopes: [
          'https://www.googleapis.com/auth/gmail.readonly',
          'https://www.googleapis.com/auth/gmail.send',
          'https://www.googleapis.com/auth/gmail.modify',
        ].join(' '),
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })
    if (error) throw error
  }

  /**
   * Sign out — clears session from localStorage and server.
   */
  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  return {
    ...authState,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
  }
}
