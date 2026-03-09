import { useMemo, useState } from 'react'
import { Activity, TrendingUp, CheckCircle, Clock, DollarSign, Users, AlertTriangle, Award } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSheetData } from '../../hooks/useSheetData'
import { filterDataByRole, applyFilters, computeKPIs, groupByMonth, groupAndSum, formatCurrency } from '../../utils/dataFilters'
import StatCard from '../../components/ui/StatCard'
import FilterBar from '../../components/ui/FilterBar'
import { SkeletonCard } from '../../components/ui/Skeleton'
import { MonthlyTrendChart, FmrcBarChart, OrderStatusPieChart, AccountTypeBarChart } from '../../components/charts/Charts'

export default function OverviewPage() {
  const { profile } = useAuth()
  const { data: allData, isLoading, error } = useSheetData()
  const [filters, setFilters] = useState({})

  const roleData = useMemo(() => filterDataByRole(allData || [], profile), [allData, profile])
  const filtered  = useMemo(() => applyFilters(roleData, filters), [roleData, filters])
  const kpis      = useMemo(() => computeKPIs(filtered), [filtered])
  const monthly   = useMemo(() => groupByMonth(filtered), [filtered])
  const byAgent   = useMemo(() => groupAndSum(filtered, 'salesAgent', 'finalFmrc'), [filtered])
  const byTL      = useMemo(() => groupAndSum(filtered, 'teamLeader', 'finalFmrc'), [filtered])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle size={32} className="text-accent-red mx-auto mb-3" />
          <p className="text-text-muted text-sm">Failed to load data. Check your configuration.</p>
          <p className="text-text-dim text-xs mt-1 font-mono">{error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <FilterBar
        data={roleData}
        filters={filters}
        onChange={setFilters}
        showAgentFilter={['admin', 'manager', 'team_leader'].includes(profile?.role)}
        showTLFilter={['admin', 'manager'].includes(profile?.role)}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard title="Total Activities" value={kpis.total} icon={Activity} color="#FF6B35" />
            <StatCard title="Active Orders" value={kpis.active} icon={CheckCircle} color="#10B981"
              sub={`${kpis.total ? Math.round(kpis.active / kpis.total * 100) : 0}% of total`} />
            <StatCard title="Pending" value={kpis.pending} icon={Clock} color="#F59E0B" />
            <StatCard title="Completed" value={kpis.completed} icon={Award} color="#4ECDC4" />
            <StatCard title="Final FMRC" value={formatCurrency(kpis.totalFmrc)} icon={TrendingUp} color="#4ECDC4" />
            <StatCard title="Final GMRC" value={formatCurrency(kpis.totalGmrc)} icon={DollarSign} color="#A855F7" />
            <StatCard title="Final PMRC" value={formatCurrency(kpis.totalPmrc)} icon={DollarSign} color="#F59E0B" />
            <StatCard title="R Balance" value={formatCurrency(kpis.totalRBal)} icon={DollarSign} color="#3B82F6" />
          </>
        )}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {!isLoading && (
          <>
            <MonthlyTrendChart data={monthly} />
            <OrderStatusPieChart data={filtered} />
          </>
        )}
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {!isLoading && (
          <>
            {profile?.role !== 'agent' && (
              <FmrcBarChart data={byAgent} labelKey="Agent" />
            )}
            {['admin', 'manager'].includes(profile?.role) && (
              <FmrcBarChart data={byTL} labelKey="Team Leader" />
            )}
            <AccountTypeBarChart data={filtered} />
          </>
        )}
      </div>
    </div>
  )
}
