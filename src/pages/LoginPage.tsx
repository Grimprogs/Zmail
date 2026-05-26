/**
 * ============================================================
 * LOGIN PAGE — src/pages/LoginPage.tsx (Phase 2 — Real Auth)
 * ============================================================
 *
 * NOW CONNECTED TO SUPABASE AUTH:
 * - Email/password login → supabase.auth.signInWithPassword()
 * - Google OAuth → supabase.auth.signInWithOAuth()
 * - Error handling with user-friendly messages
 * - Loading states during API calls
 * - Redirect to dashboard on success
 *
 * BEGINNER MISTAKE TO AVOID:
 * Don't call navigate('/') after signIn — the auth state change
 * triggers ProtectedRoute to render the dashboard automatically.
 * We navigate manually here just for the email/password flow since
 * onAuthStateChange handles it before navigate fires sometimes.
 * ============================================================
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, Globe, AlertCircle } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function LoginPage() {
  const navigate = useNavigate()
  const { signIn, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(email, password)
      navigate('/')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed'
      // Make Supabase error messages more user-friendly
      if (message.includes('Invalid login credentials')) {
        setError('Wrong email or password. Please try again.')
      } else if (message.includes('Email not confirmed')) {
        setError('Please check your email and confirm your account first.')
      } else {
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setError('')
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
      // Google OAuth redirects the page — so this code won't run
      // after redirect. The session is picked up on return.
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google login failed')
      setGoogleLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-text-primary">Sign in to Zmail</h2>
      <p className="mt-1.5 text-sm text-text-secondary">
        Access your unified communication dashboard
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
        onClick={handleGoogleLogin}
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

      {/* Divider */}
      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-text-muted">or sign in with email</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Email/Password Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-text-secondary">
            Email
          </label>
          <input
            id="email"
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
          <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-text-secondary">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
              <LogIn className="h-4 w-4" />
              Sign In
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-text-muted">
        Don't have an account?{' '}
        <Link to="/signup" className="font-medium text-brand-400 transition-colors hover:text-brand-300">
          Create one
        </Link>
      </p>
    </div>
  )
}
