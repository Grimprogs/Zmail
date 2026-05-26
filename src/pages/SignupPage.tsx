/**
 * ============================================================
 * SIGNUP PAGE — src/pages/SignupPage.tsx (Phase 2 — Real Auth)
 * ============================================================
 *
 * NOW CONNECTED TO SUPABASE AUTH:
 * - supabase.auth.signUp() creates a new user
 * - By default, Supabase sends a confirmation email
 * - We show a success message after signup
 * - Google OAuth as alternative signup method
 *
 * SUPABASE SIGNUP FLOW:
 * 1. User enters email + password
 * 2. signUp() → Supabase creates user in auth.users
 * 3. Supabase sends confirmation email (if enabled in dashboard)
 * 4. User clicks link in email → account confirmed
 * 5. User can now log in
 *
 * TIP: In Supabase Dashboard → Auth → Settings, you can
 * disable email confirmation for development to skip step 3-4.
 * ============================================================
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, Globe, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function SignupPage() {
  const { signUp, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      await signUp(email, password)
      setSuccess(true)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Signup failed'
      if (message.includes('already registered')) {
        setError('This email is already registered. Try signing in instead.')
      } else {
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignup = async () => {
    setError('')
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google signup failed')
      setGoogleLoading(false)
    }
  }

  // Show success message after signup
  if (success) {
    return (
      <div className="text-center animate-fade-in">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
          <CheckCircle className="h-7 w-7 text-success" />
        </div>
        <h2 className="text-xl font-bold text-text-primary">Check your email</h2>
        <p className="mt-2 text-sm text-text-secondary">
          We've sent a confirmation link to <span className="font-medium text-text-primary">{email}</span>.
          <br />Click the link to activate your account.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-400 transition-colors hover:text-brand-300"
        >
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-text-primary">Create your account</h2>
      <p className="mt-1.5 text-sm text-text-secondary">
        Join ZEEXAI's unified communication platform
      </p>

      {/* Error display */}
      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-danger/10 px-3 py-2.5 text-sm text-danger animate-fade-in">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Google OAuth Button */}
      <button
        onClick={handleGoogleSignup}
        disabled={googleLoading}
        className="
          mt-6 flex w-full items-center justify-center gap-3 rounded-lg
          border border-border bg-surface-200 py-2.5 text-sm font-medium
          text-text-primary transition-all duration-200
          hover:bg-surface-300 hover:border-border-hover
          disabled:cursor-not-allowed disabled:opacity-60
        "
      >
        {googleLoading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-text-muted border-t-text-primary" />
        ) : (
          <>
            <Globe className="h-4 w-4" />
            Continue with Google
          </>
        )}
      </button>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-text-muted">or sign up with email</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label htmlFor="signup-email" className="mb-1.5 block text-xs font-medium text-text-secondary">
            Work Email
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@zeexai.com"
            required
            className="
              h-10 w-full rounded-lg border border-border bg-surface-100
              px-3 text-sm text-text-primary placeholder-text-muted
              transition-all duration-200
              focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30
            "
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-text-secondary">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 characters"
            required
            className="
              h-10 w-full rounded-lg border border-border bg-surface-100
              px-3 text-sm text-text-primary placeholder-text-muted
              transition-all duration-200
              focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30
            "
          />
        </div>

        <div>
          <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-medium text-text-secondary">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="
              h-10 w-full rounded-lg border border-border bg-surface-100
              px-3 text-sm text-text-primary placeholder-text-muted
              transition-all duration-200
              focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30
            "
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="
            flex h-10 w-full items-center justify-center gap-2 rounded-lg
            bg-brand-600 text-sm font-semibold text-white
            shadow-lg shadow-brand-600/20
            transition-all duration-200
            hover:bg-brand-500
            disabled:cursor-not-allowed disabled:opacity-60
          "
        >
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-400 transition-colors hover:text-brand-300">
          Sign in
        </Link>
      </p>
    </div>
  )
}
