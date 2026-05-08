import { useUIStore } from '@/stores/uiStore'
import { useSimulationStore } from '@/stores/simulationStore'

export function MiniMetricsPanel() {
  const metrics = useSimulationStore((state) => state.currentFrame?.metrics_snapshot)
  const openDashboard = useUIStore((state) => state.openDashboard)

  const cityHealth = metrics
    ? Math.round((
        (metrics.equity_hosp_coverage ?? 55) * 0.25 +
        (metrics.equity_school_access ?? 68) * 0.2 +
        (metrics.mobility_transit_coverage ?? 42) * 0.2 +
        (metrics.env_green_ratio ?? 14) * 0.15 +
        (100 - (metrics.equity_infra_gini ?? 51)) * 0.2
      ))
    : 61

  const equityScore = metrics ? Math.round(100 - (metrics.equity_infra_gini ?? 51)) : 49

  const cards = [
    { label: 'City Health', value: cityHealth, unit: '/100', color: cityHealth >= 75 ? '#10b981' : cityHealth >= 60 ? '#f59e0b' : '#ef4444' },
    { label: 'Equity Score', value: equityScore, unit: '/100', color: equityScore >= 70 ? '#10b981' : equityScore >= 50 ? '#f59e0b' : '#ef4444' },
    { label: 'Transit Access', value: Math.round(metrics?.mobility_transit_coverage ?? 42), unit: '/100', color: '#8b5cf6' },
    { label: 'Emergency Access', value: Math.round(metrics?.equity_hosp_coverage ?? 55), unit: '/100', color: '#60A5FA' },
  ]

  return (
    <button
      onMouseEnter={openDashboard}
      style={{ position: 'absolute', right: 18, bottom: 18, zIndex: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, border: 0, background: 'transparent', cursor: 'pointer' }}
    >
      {cards.map(({ label, value, unit, color }) => (
        <div
          key={label}
          style={{ width: 94, height: 72, border: '1px solid var(--color-border-subtle)', borderRadius: 10, background: 'rgba(10,14,26,0.92)', backdropFilter: 'blur(8px)', boxShadow: 'var(--shadow-md)', padding: '8px 10px', color: 'white', textAlign: 'left' }}
        >
          <div style={{ color: 'var(--color-text-muted)', fontSize: 9, fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
          <strong style={{ fontSize: 22, color }}>{value}</strong>
          <span style={{ color: 'var(--color-text-secondary)', fontSize: 10 }}>{unit}</span>
        </div>
      ))}
    </button>
  )
}
