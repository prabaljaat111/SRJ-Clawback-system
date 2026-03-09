import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSheetData } from '../../hooks/useSheetData'
import { filterDataByRole, applyFilters, groupAndSum, groupByMonth, formatCurrency } from '../../utils/dataFilters'
import FilterBar from '../../components/ui/FilterBar'
import { FmrcBarChart, MonthlyTrendChart, OrderStatusPieChart, AccountTypeBarChart } from '../../components/charts/Charts'

export default function AnalyticsPage() {
  const { profile } = useAuth()
  const { data: allData, isLoading } = useSheetData()
  const [filters, setFilters] = useState({})

  const roleData = useMemo(() => filterDataByRole(allData || [], profile), [allData, profile])
  const filtered  = useMemo(() => applyFilters(roleData, filters), [roleData, filters])

  const byAgent   = useMemo(() => groupAndSum(filtered, 'salesAgent', 'finalFmrc'), [filtered])
  const byTL      = useMemo(() => groupAndSum(filtered, 'teamLeader', 'finalFmrc'), [filtered])
  const byManager = useMemo(() => groupAndSum(filtered, 'manager', 'finalFmrc'), [filtered])
  const monthly   = useMemo(() => groupByMonth(filtered), [filtered])
  const monthlyGmrc = useMemo(() => groupByMonth(filtered, 'finalGmrc'), [filtered])

  // Top performer
  const topAgent = byAgent[0]

  return (
    <div className="space-y-6">
      <FilterBar
        data={roleData}
        filters={filters}
        onChange={setFilters}
        showAgentFilter={['admin', 'manager', 'team_leader'].includes(profile?.role)}
        showTLFilter={['admin', 'manager'].includes(profile?.role)}
      />

      {/* Top performers strip */}
      {!isLoading && topAgent && (
        <div className="card p-4 flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-lg">🏆</div>
          <div>
            <p className="text-xs text-text-muted">Top Performer by FMRC</p>
            <p className="text-sm font-semibold text-text-primary">
              {topAgent.name} — <span className="text-accent-teal">{formatCurrency(topAgent.value)}</span>
            </p>
          </div>
        </div>
      )}

      {!isLoading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MonthlyTrendChart data={monthly} />
            <OrderStatusPieChart data={filtered} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FmrcBarChart data={byAgent} labelKey="Agent" />
            {['admin', 'manager'].includes(profile?.role) && (
              <FmrcBarChart data={byTL} labelKey="Team Leader" />
            )}
            {profile?.role === 'admin' && (
              <FmrcBarChart data={byManager} labelKey="Manager" />
            )}
            <AccountTypeBarChart data={filtered} />
          </div>
        </>
      )}
    </div>
  )
}
