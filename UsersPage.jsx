import { useState } from 'react'
import { Plus, Edit2, Trash2, X, Check, AlertTriangle, Users } from 'lucide-react'
import { useUsers } from '../../hooks/useUsers'
import Badge from '../../components/ui/Badge'
import { SkeletonTable } from '../../components/ui/Skeleton'

const ROLES = ['admin', 'manager', 'team_leader', 'agent']
const IS_DEMO = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL === 'your_supabase_project_url'

function UserModal({ onClose, users }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'agent', assignedTo: '', sheetName: '' })
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const eligibleParents = users?.filter(u => {
    if (form.role === 'agent') return u.role === 'team_leader'
    if (form.role === 'team_leader') return u.role === 'manager'
    return false
  }) || []

  async function handleSubmit() {
    if (IS_DEMO) {
      alert('User creation requires real Supabase connection. In demo mode, users are pre-seeded.')
      onClose()
      return
    }
    setLoading(true)
    try {
      // Would call createUser from api/auth.js
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="card w-full max-w-md p-6 shadow-2xl animate-in">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-text-primary">Add New User</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={14} /></button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-wider mb-1.5">Full Name</label>
            <input className="input-field" placeholder="John Doe" value={form.fullName} onChange={e => set('fullName', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-wider mb-1.5">Email</label>
            <input type="email" className="input-field" placeholder="john@company.com" value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-wider mb-1.5">Password</label>
            <input type="password" className="input-field" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-wider mb-1.5">Role</label>
            <select className="input-field" value={form.role} onChange={e => set('role', e.target.value)}>
              {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-wider mb-1.5">Sheet Name (must match Google Sheet exactly)</label>
            <input className="input-field" placeholder="Name as in sheet column" value={form.sheetName} onChange={e => set('sheetName', e.target.value)} />
          </div>
          {eligibleParents.length > 0 && (
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-wider mb-1.5">Assigned To</label>
              <select className="input-field" value={form.assignedTo} onChange={e => set('assignedTo', e.target.value)}>
                <option value="">Select…</option>
                {eligibleParents.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
              </select>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="btn-ghost flex-1 border border-border">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">
            {loading ? 'Creating…' : 'Create User'}
          </button>
        </div>

        {IS_DEMO && (
          <p className="text-xs text-amber-400 mt-3 text-center">
            ⚠ Demo mode: user creation is simulated
          </p>
        )}
      </div>
    </div>
  )
}

export default function UsersPage() {
  const { data: users, isLoading } = useUsers()
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = users?.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.includes(search.toLowerCase())
  ) || []

  // Build hierarchy labels
  const userMap = Object.fromEntries((users || []).map(u => [u.id, u]))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent-purple/10 border border-accent-purple/30 flex items-center justify-center">
            <Users size={16} className="text-accent-purple" />
          </div>
          <div>
            <h2 className="font-display font-bold text-text-primary">User Management</h2>
            <p className="text-xs text-text-muted">{users?.length || 0} users total</p>
          </div>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={14} /> Add User
        </button>
      </div>

      {/* Search */}
      <input
        className="input-field max-w-xs"
        placeholder="Search users…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Table */}
      {isLoading ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-bg-secondary">
                {['Name', 'Email', 'Role', 'Sheet Name', 'Reports To', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className="border-b border-border hover:bg-bg-hover transition-colors">
                  <td className="table-cell font-medium text-text-primary">{u.full_name}</td>
                  <td className="table-cell font-mono text-xs">{u.email}</td>
                  <td className="table-cell"><Badge value={u.role} type="role" /></td>
                  <td className="table-cell font-mono text-xs text-text-muted">{u.sheet_name || '—'}</td>
                  <td className="table-cell text-xs">{userMap[u.assigned_to]?.full_name || '—'}</td>
                  <td className="table-cell">
                    <div className="flex gap-1">
                      <button className="btn-ghost p-1.5" title="Edit (requires Supabase)">
                        <Edit2 size={12} />
                      </button>
                      <button className="btn-ghost p-1.5 hover:text-accent-red" title="Delete (requires Supabase)">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-text-muted text-sm">No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <UserModal onClose={() => setShowModal(false)} users={users} />}
    </div>
  )
}
