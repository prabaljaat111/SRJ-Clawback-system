import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, AlertCircle, ChevronDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { DEMO_USERS } from '../../api/auth'

const IS_DEMO = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL === 'your_supabase_project_url'

const DEMO_QUICK = DEMO_USERS.map(u => ({
  email: u.email,
  label: `${u.full_name} (${u.role.replace('_', ' ')})`,
  role: u.role,
}))

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  function quickLogin(u) {
    setEmail(u.email)
    setPassword('demo')
    setShowDemo(false)
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      {/* Background grid */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(#1E293B22 1px, transparent 1px), linear-gradient(90deg, #1E293B22 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(255,107,53,0.08) 0%, transparent 70%)' }} />

      <div className="relative w-full max-w-sm animate-in">
        {/* Card */}
        <div className="card p-8 shadow-2xl" style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.5)' }}>
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-accent-orange mx-auto flex items-center justify-center mb-4 glow-orange">
              <Shield size={26} className="text-white" />
            </div>
            <h1 className="font-display font-bold text-2xl text-text-primary">SalesPulse</h1>
            <p className="text-sm text-text-muted mt-1">Role-Based Sales Dashboard</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-accent-red bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : 'Sign In'}
            </button>
          </form>

          {/* Demo mode quick login */}
          {IS_DEMO && (
            <div className="mt-6 pt-5 border-t border-border">
              <button
                onClick={() => setShowDemo(s => !s)}
                className="flex items-center justify-between w-full text-xs font-semibold text-accent-amber uppercase tracking-wider"
              >
                <span>Demo Quick Login</span>
                <ChevronDown size={12} className={`transition-transform ${showDemo ? 'rotate-180' : ''}`} />
              </button>

              {showDemo && (
                <div className="mt-3 space-y-1">
                  {DEMO_QUICK.map(u => (
                    <button
                      key={u.email}
                      onClick={() => quickLogin(u)}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors"
                    >
                      <span className="font-medium">{u.label}</span>
                      <span className="block text-text-dim font-mono">{u.email}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-text-dim mt-4">
          View-only dashboard · Data from Google Sheets
        </p>
      </div>
    </div>
  )
}
