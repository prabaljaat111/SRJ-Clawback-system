/**
 * Role-based data filtering.
 * This is the core security utility — every dashboard must pass data through here.
 *
 * Hierarchy:
 *   Admin      → all rows
 *   Manager    → rows where row.manager === profile.sheet_name
 *   TeamLeader → rows where row.teamLeader === profile.sheet_name
 *   Agent      → rows where row.salesAgent === profile.sheet_name
 */
export function filterDataByRole(allData, profile) {
  if (!profile || !allData) return []

  switch (profile.role) {
    case 'admin':
      return allData

    case 'manager':
      return allData.filter(row =>
        row.manager === profile.sheet_name
      )

    case 'team_leader':
      return allData.filter(row =>
        row.teamLeader === profile.sheet_name
      )

    case 'agent':
      return allData.filter(row =>
        row.salesAgent === profile.sheet_name
      )

    default:
      return []
  }
}

/**
 * Get all unique values for a given field from data array.
 */
export function getUniqueValues(data, field) {
  return [...new Set(data.map(r => r[field]).filter(Boolean))].sort()
}

/**
 * Apply user-driven filters (search, status, month, etc.) on top of role-filtered data.
 */
export function applyFilters(data, filters) {
  let result = [...data]

  if (filters.search) {
    const q = filters.search.toLowerCase()
    result = result.filter(r =>
      r.companyName.toLowerCase().includes(q) ||
      r.salesAgent.toLowerCase().includes(q) ||
      r.teamLeader.toLowerCase().includes(q) ||
      r.manager.toLowerCase().includes(q) ||
      r.activityNumber.toLowerCase().includes(q) ||
      r.bscsCode.toLowerCase().includes(q)
    )
  }

  if (filters.month && filters.month !== 'all') {
    result = result.filter(r => r.month === filters.month)
  }

  if (filters.orderStatus && filters.orderStatus !== 'all') {
    result = result.filter(r => r.orderStatus === filters.orderStatus)
  }

  if (filters.accountType && filters.accountType !== 'all') {
    result = result.filter(r => r.accountType === filters.accountType)
  }

  if (filters.activityType && filters.activityType !== 'all') {
    result = result.filter(r => r.activityType === filters.activityType)
  }

  if (filters.agent && filters.agent !== 'all') {
    result = result.filter(r => r.salesAgent === filters.agent)
  }

  if (filters.teamLeader && filters.teamLeader !== 'all') {
    result = result.filter(r => r.teamLeader === filters.teamLeader)
  }

  return result
}

/**
 * Compute KPI summary stats from a data array.
 */
export function computeKPIs(data) {
  const total       = data.length
  const active      = data.filter(r => r.orderStatus === 'Active').length
  const pending     = data.filter(r => r.orderStatus === 'Pending').length
  const completed   = data.filter(r => r.orderStatus === 'Completed').length
  const inProgress  = data.filter(r => r.orderStatus === 'In Progress').length

  const totalFmrc   = data.reduce((s, r) => s + r.finalFmrc, 0)
  const totalGmrc   = data.reduce((s, r) => s + r.finalGmrc, 0)
  const totalPmrc   = data.reduce((s, r) => s + r.finalPmrc, 0)
  const totalRBal   = data.reduce((s, r) => s + r.finalRBal, 0)

  return { total, active, pending, completed, inProgress, totalFmrc, totalGmrc, totalPmrc, totalRBal }
}

/**
 * Group data by a field and compute sum of a numeric field.
 */
export function groupAndSum(data, groupField, sumField) {
  const map = {}
  for (const row of data) {
    const key = row[groupField] || 'Unknown'
    map[key] = (map[key] || 0) + (row[sumField] || 0)
  }
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

/**
 * Group data by month for trend charts.
 */
const MONTH_ORDER = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export function groupByMonth(data, valueField = 'finalFmrc') {
  const map = {}
  for (const row of data) {
    const m = row.month || 'Unknown'
    if (!map[m]) map[m] = { month: m, count: 0, value: 0 }
    map[m].count++
    map[m].value += row[valueField] || 0
  }
  return MONTH_ORDER
    .filter(m => map[m])
    .map(m => map[m])
}

/**
 * Format currency numbers
 */
export function formatCurrency(num) {
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`
  if (num >= 1000)   return `₹${(num / 1000).toFixed(1)}K`
  return `₹${num}`
}

export function formatNumber(num) {
  return new Intl.NumberFormat('en-IN').format(Math.round(num))
}
