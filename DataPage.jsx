import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSheetData } from '../../hooks/useSheetData'
import { filterDataByRole, applyFilters } from '../../utils/dataFilters'
import DataTable from '../../components/ui/DataTable'
import FilterBar from '../../components/ui/FilterBar'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { Download, AlertTriangle } from 'lucide-react'

function exportCSV(data) {
  if (!data.length) return
  const keys = Object.keys(data[0])
  const csv = [
    keys.join(','),
    ...data.map(row => keys.map(k => `"${String(row[k] ?? '').replace(/"/g, '""')}"`).join(','))
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sales-data-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
}

export default function DataPage() {
  const { profile } = useAuth()
  const { data: allData, isLoading, error } = useSheetData()
  const [filters, setFilters] = useState({})

  const roleData = useMemo(() => filterDataByRole(allData || [], profile), [allData, profile])
  const filtered  = useMemo(() => applyFilters(roleData, filters), [roleData, filters])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle size={32} className="text-accent-red mx-auto mb-3" />
          <p className="text-text-muted text-sm">Failed to load data.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterBar
          data={roleData}
          filters={filters}
          onChange={setFilters}
          showAgentFilter={['admin', 'manager', 'team_leader'].includes(profile?.role)}
          showTLFilter={['admin', 'manager'].includes(profile?.role)}
        />
        <button
          onClick={() => exportCSV(filtered)}
          className="btn-ghost flex items-center gap-2 border border-border"
          disabled={!filtered.length}
        >
          <Download size={13} />
          Export CSV
        </button>
      </div>

      {isLoading ? (
        <SkeletonTable rows={10} cols={8} />
      ) : (
        <DataTable data={filtered} role={profile?.role} />
      )}
    </div>
  )
}
