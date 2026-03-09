import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../api/supabase'
import { DEMO_USERS } from '../api/auth'

const AuthContext = createContext(null)

const IS_DEMO = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL === 'your_supabase_project_url'

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Resolve user profile from Supabase or demo store
  const resolveProfile = useCallback(async (authUser) => {
    if (!authUser) { setProfile(null); return }

    if (IS_DEMO) {
      // Match by email in demo users
      const demoProfile = DEMO_USERS.find(u => u.email === authUser.email)
      setProfile(demoProfile || null)
      return
    }

    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()
      setProfile(data)
    } catch {
      setProfile(null)
    }
  }, [])

  useEffect(() => {
    if (IS_DEMO) {
      // Check for persisted demo session
      const saved = sessionStorage.getItem('demo_user')
      if (saved) {
        const parsed = JSON.parse(saved)
        setUser(parsed)
        resolveProfile(parsed)
      }
      setLoading(false)
      return
    }

    // Real Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      resolveProfile(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      resolveProfile(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [resolveProfile])

  // ─── Login ─────────────────────────────────────────────────────────────────

  async function login(email, password) {
    if (IS_DEMO) {
      const demoUser = DEMO_USERS.find(u => u.email === email)
      if (!demoUser) throw new Error('User not found in demo mode')
      // Demo: any password works
      const authUser = { id: demoUser.id, email: demoUser.email }
      sessionStorage.setItem('demo_user', JSON.stringify(authUser))
      setUser(authUser)
      setProfile(demoUser)
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  // ─── Logout ────────────────────────────────────────────────────────────────

  async function logout() {
    if (IS_DEMO) {
      sessionStorage.removeItem('demo_user')
      setUser(null)
      setProfile(null)
      return
    }
    await supabase.auth.signOut()
  }

  const value = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    login,
    logout,
    isDemo: IS_DEMO,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
