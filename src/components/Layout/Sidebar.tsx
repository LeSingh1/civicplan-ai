import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import * as d3 from 'd3'
import { useCityStore } from '@/stores/cityStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useScenarioStore, scenarioColors, scenarioLabels } from '@/stores/scenarioStore'

// ── Civic Baseline Data ─────────────────────────────────────────────────────
const BEFORE = { residentsServed: 41000, studentsServed: 8200, emergencyAccess: 55, parkAccess: 48, transitAccess: 42, equityScore: 49, cityHealth: 61, fifteenMinScore: 54, serviceGapsFixed: 0 }
const AFTER = { residentsServed: 74000, studentsServed: 14800, emergencyAccess: 79, parkAccess: 71, transitAccess: 68, equityScore: 86, cityHealth: 82, fifteenMinScore: 79, serviceGapsFixed: 4 }

const UNDERSERVED_DISTRICTS = [
  { name: 'South Emergency Gap', residents: 22000, issue: 'No clinic within 3 miles', fix: 'Add South Emergency Gap Clinic', equityGain: 37, color: '#ef4444' },
  { name: 'East Education District', residents: 11000, issue: 'Overcrowded schools, no new capacity', fix: 'Expand East Education Capacity', equityGain: 18, color: '#f59e0b' },
  { name: 'North Transit Gap', residents: 9500, issue: 'No bus access for new housing zone', fix: 'North Transit Corridor Extension', equityGain: 22, color: '#8b5cf6' },
  { name: 'Central Green Space Gap', residents: 8200, issue: 'No park within 1 mile for families', fix: 'Central Community Green Space', equityGain: 14, color: '#10b981' },
]

const AI_RECOMMENDATIONS = [
  {
    id: 'clinic', title: 'South Emergency Gap Clinic', icon: '🏥', cost: '$4.2M', color: '#ef4444',
    why: '22,000 projected residents lack nearby clinic access, increasing emergency response delays and unequal health access.',
    impact: { 'Emergency Access': '55 → 79', 'Equity Score': '49 → 86', '15-Min Score': '54 → 79' },
    benefits: ['22,000 residents total', 'Families & seniors in New Housing Zone', 'Reduces ER delays by est. 40%'],
    whoBenefits: { Families: true, Seniors: true, Students: false, Commuters: false, 'New Residents': true },
  },
  {
    id: 'school', title: 'East Education Capacity Expansion', icon: '🏫', cost: '$6.8M', color: '#f59e0b',
    why: '11,000 students face overcrowding. New housing growth will add 3,200 more students by 2030.',
    impact: { 'Students Served': '+6,600', 'Equity Score': '+18', '15-Min Score': '+12' },
    benefits: ['11,000 students served', 'Working families in eastern Fremon', 'Reduces student busing costs'],
    whoBenefits: { Families: true, Seniors: false, Students: true, Commuters: false, 'New Residents': true },
  },
  {
    id: 'transit', title: 'North Transit Corridor Extension', icon: '🚌', cost: '$1.9M', color: '#8b5cf6',
    why: 'New housing zone has no transit link. Residents rely entirely on cars, increasing congestion.',
    impact: { 'Transit Access': '42 → 68', 'Equity Score': '+22', '15-Min Score': '+18' },
    benefits: ['9,500 new-housing residents', 'Seniors & commuters without cars', 'Reduces peak congestion 15%'],
    whoBenefits: { Families: false, Seniors: true, Students: true, Commuters: true, 'New Residents': true },
  },
  {
    id: 'park', title: 'Central Community Green Space', icon: '🌳', cost: '$1.1M', color: '#10b981',
    why: '8,200 families lack walkable outdoor space. Green access correlates with public health outcomes.',
    impact: { 'Park Access': '48 → 71', 'Equity Score': '+14', '15-Min Score': '+10' },
    benefits: ['8,200 residents', 'Children, families, and seniors', 'Reduces urban heat island effect'],
    whoBenefits: { Families: true, Seniors: true, Students: true, Commuters: false, 'New Residents': false },
  },
]

// ── Main Sidebar ─────────────────────────────────────────────────────────────
export function Sidebar({ wsSend }: { wsSend: (payload: unknown) => void }) {
  const city = useCityStore((state) => state.selectedCity)
  const metrics = useSimulationStore((state) => state.currentFrame?.metrics_snapshot)
  const history = useSimulationStore((state) => state.metricsHistory)
  const activeScenario = useScenarioStore((state) => state.activeScenario)
  const setScenario = useScenarioStore((state) => state.setScenario)
  const openDashboard = useUIStore((state) => state.openDashboard)

  const [aiPlanApplied, setAiPlanApplied] = useState(false)
  const [publicComment, setPublicComment] = useState('')
  const [showCommentFor, setShowCommentFor] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'copilot' | 'metrics' | 'equity' | 'report'>('copilot')

  const displayMetrics = aiPlanApplied ? AFTER : BEFORE

  const handleApplyPlan = () => setAiPlanApplied(true)

  const generateComment = (recId: string) => {
    const rec = AI_RECOMMENDATIONS.find((r) => r.id === recId)
    if (!rec) return
    setPublicComment(`I support the ${rec.title} for Fremon. ${rec.why} This investment will benefit ${rec.benefits[0]} and improve equity, access, and quality of life for all residents. I urge the city council to prioritize this public investment in the upcoming budget cycle.`)
    setShowCommentFor(recId)
  }

  const TABS = [
    { id: 'copilot' as const, label: 'AI Copilot', icon: '🤖' },
    { id: 'metrics' as const, label: 'Impact', icon: '📊' },
    { id: 'equity' as const, label: 'Equity', icon: '⚖️' },
    { id: 'report' as const, label: 'Report', icon: '📄' },
  ]

  return (
    <aside style={{ position: 'fixed', left: 0, top: 56, width: 340, height: 'calc(100vh - 120px)', zIndex: 40, background: 'var(--color-bg-sidebar)', borderRight: '1px solid var(--color-border-subtle)', display: 'flex', flexDirection: 'column' }}>
      {/* City header */}
      <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--color-border-subtle)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: 'linear-gradient(135deg,#1D6FA8,#17A589)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🏙️</div>
          <div>
            <h2 style={{ margin: 0, color: 'white', fontSize: 16, fontWeight: 700 }}>{city?.name ?? 'Fremon'}</h2>
            <p style={{ margin: '1px 0 0', color: 'var(--color-text-secondary)', fontSize: 12 }}>{city?.country ?? 'United States'} · Fast-Growing Suburb</p>
            <p style={{ margin: '2px 0 0', color: '#60A5FA', fontSize: 12, fontWeight: 600 }}>{((city?.population_current ?? 240000)).toLocaleString()} residents · Growing {city?.urban_growth_rate ?? 3.8}%/yr</p>
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-panel)', flexShrink: 0 }}>
        {TABS.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{ flex: 1, padding: '6px 0', border: 0, borderBottom: activeTab === id ? '2px solid #60A5FA' : '2px solid transparent', background: 'transparent', color: activeTab === id ? '#60A5FA' : 'var(--color-text-muted)', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, cursor: 'pointer', lineHeight: 1.3 }}
          >
            <div style={{ fontSize: 14, marginBottom: 2 }}>{icon}</div>
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {activeTab === 'copilot' && (
          <CopilotPanel
            aiPlanApplied={aiPlanApplied}
            displayMetrics={displayMetrics}
            onApplyPlan={handleApplyPlan}
            onGenerateComment={generateComment}
            publicComment={publicComment}
            showCommentFor={showCommentFor}
          />
        )}
        {activeTab === 'metrics' && <MetricsPanel history={history} displayMetrics={displayMetrics} aiPlanApplied={aiPlanApplied} onOpen={openDashboard} />}
        {activeTab === 'equity' && <EquityPanel districts={UNDERSERVED_DISTRICTS} aiPlanApplied={aiPlanApplied} />}
        {activeTab === 'report' && <ReportPanel city={city} aiPlanApplied={aiPlanApplied} />}
      </div>

      {/* Scenario bar */}
      <div style={{ padding: '10px 14px', borderTop: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-panel)', flexShrink: 0 }}>
        <div style={{ fontSize: 9, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>Growth Scenario</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {(Object.keys(scenarioLabels) as Array<keyof typeof scenarioLabels>).map((s) => (
            <button
              key={s}
              onClick={() => { if (s !== activeScenario) wsSend({ type: 'SCENARIO_CHANGE', scenario_id: s }); setScenario(s) }}
              style={{ height: 30, borderRadius: 999, border: `1px solid ${scenarioColors[s]}`, background: activeScenario === s ? scenarioColors[s] : 'transparent', color: activeScenario === s ? 'white' : scenarioColors[s], fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
            >
              {scenarioLabels[s]}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}

// ── AI Copilot Panel ──────────────────────────────────────────────────────────
function CopilotPanel({ aiPlanApplied, displayMetrics, onApplyPlan, onGenerateComment, publicComment, showCommentFor }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* City Health Score */}
      <div style={{ padding: 14, borderRadius: 12, background: 'var(--color-bg-panel)', border: '1px solid var(--color-border-subtle)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Community Health Score</span>
          {aiPlanApplied && <span style={{ fontSize: 10, color: '#10b981', fontWeight: 700, background: 'rgba(16,185,129,0.12)', padding: '2px 8px', borderRadius: 999 }}>Plan Applied</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: 40, fontWeight: 800, color: displayMetrics.cityHealth >= 75 ? '#10b981' : '#f59e0b', lineHeight: 1 }}>{displayMetrics.cityHealth}</span>
          <span style={{ color: 'var(--color-text-muted)', fontSize: 13, paddingBottom: 3 }}>/100</span>
          {aiPlanApplied && <span style={{ color: '#10b981', fontSize: 12, fontWeight: 700, paddingBottom: 3 }}>↑ from {BEFORE.cityHealth}</span>}
        </div>
        <div style={{ height: 5, background: 'var(--color-bg-card)', borderRadius: 999, overflow: 'hidden' }}>
          <motion.div animate={{ width: `${displayMetrics.cityHealth}%` }} transition={{ duration: 0.8 }} style={{ height: '100%', background: displayMetrics.cityHealth >= 75 ? '#10b981' : '#f59e0b', borderRadius: 999 }} />
        </div>
      </div>

      {/* Top problem alert */}
      <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
        <div style={{ fontSize: 10, color: '#ef4444', fontWeight: 700, textTransform: 'uppercase', marginBottom: 5 }}>⚠ Top Problem Detected</div>
        <div style={{ color: 'white', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>South Emergency Gap lacks clinic coverage.</div>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: 12, lineHeight: 1.5 }}>22,000 projected residents lack nearby clinic access, which increases emergency response delays and unequal health access.</div>
        <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: 10, fontWeight: 600 }}>Emergency Access: 55/100</span>
          <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: 10, fontWeight: 600 }}>Equity Score: 49/100</span>
        </div>
      </div>

      {/* Apply AI Plan */}
      {!aiPlanApplied ? (
        <button
          onClick={onApplyPlan}
          style={{ width: '100%', height: 46, borderRadius: 10, background: 'linear-gradient(135deg,#1D6FA8,#17A589)', border: 'none', color: 'white', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
        >
          Apply AI Infrastructure Plan
        </button>
      ) : (
        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', textAlign: 'center' }}>
          <div style={{ color: '#10b981', fontWeight: 700, fontSize: 13 }}>AI Plan Applied to Map</div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: 11, marginTop: 2 }}>City Health: {BEFORE.cityHealth} → {AFTER.cityHealth} · Serves {AFTER.residentsServed.toLocaleString()} residents</div>
        </div>
      )}

      {/* Recommendations */}
      <div>
        <div style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>Recommended Public Investments</div>
        {AI_RECOMMENDATIONS.map((rec) => (
          <RecommendationCard
            key={rec.id}
            rec={rec}
            onGenerateComment={onGenerateComment}
            publicComment={showCommentFor === rec.id ? publicComment : ''}
          />
        ))}
      </div>
    </div>
  )
}

function RecommendationCard({ rec, onGenerateComment, publicComment }: { rec: typeof AI_RECOMMENDATIONS[0]; onGenerateComment: (id: string) => void; publicComment: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ marginBottom: 8, borderRadius: 10, border: `1px solid ${rec.color}33`, overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: `${rec.color}0D`, border: 'none', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}
      >
        <span style={{ fontSize: 18 }}>{rec.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 700 }}>{rec.title}</div>
          <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 1 }}>Est. {rec.cost}</div>
        </div>
        <span style={{ color: rec.color }}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div style={{ padding: '12px 12px', background: 'var(--color-bg-panel)' }}>
          <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{rec.why}</p>

          <div style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 5 }}>Expected Impact</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 10 }}>
            {Object.entries(rec.impact).map(([key, val]) => (
              <div key={key} style={{ padding: '5px 6px', borderRadius: 6, background: 'var(--color-bg-card)', textAlign: 'center' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#60A5FA' }}>{val}</div>
                <div style={{ fontSize: 9, color: 'var(--color-text-muted)', marginTop: 1 }}>{key}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 5 }}>Who Benefits</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
            {Object.entries(rec.whoBenefits).filter(([, v]) => v).map(([k]) => (
              <span key={k} style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(96,165,250,0.12)', color: '#60A5FA', fontSize: 10, fontWeight: 600 }}>{k}</span>
            ))}
          </div>

          {rec.benefits.map((b, i) => (
            <div key={i} style={{ fontSize: 11, color: 'var(--color-text-secondary)', padding: '3px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>✓ {b}</div>
          ))}

          <button
            onClick={() => onGenerateComment(rec.id)}
            style={{ marginTop: 10, width: '100%', height: 34, borderRadius: 8, border: `1px solid ${rec.color}55`, background: 'transparent', color: rec.color, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
          >
            Generate Public Comment
          </button>

          {publicComment && (
            <div style={{ marginTop: 8, padding: 10, borderRadius: 8, background: 'rgba(96,165,250,0.07)', border: '1px solid rgba(96,165,250,0.18)', fontSize: 11, color: 'var(--color-text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>
              "{publicComment}"
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Impact Metrics Panel ──────────────────────────────────────────────────────
function MetricsPanel({ history, displayMetrics, aiPlanApplied, onOpen }: any) {
  const cards = [
    { label: 'Residents Served', value: displayMetrics.residentsServed.toLocaleString(), before: BEFORE.residentsServed.toLocaleString(), icon: '👥', color: '#60A5FA', get: (m: any) => m.pop_total ?? 0 },
    { label: 'Students Served', value: displayMetrics.studentsServed.toLocaleString(), before: BEFORE.studentsServed.toLocaleString(), icon: '🎓', color: '#a78bfa', get: (m: any) => m.equity_school_access ?? 0 },
    { label: 'Emergency Access', value: `${displayMetrics.emergencyAccess}`, before: `${BEFORE.emergencyAccess}`, icon: '🚑', unit: '/100', color: '#ef4444', get: (m: any) => m.equity_hosp_coverage ?? 0 },
    { label: 'Park Access', value: `${displayMetrics.parkAccess}`, before: `${BEFORE.parkAccess}`, icon: '🌳', unit: '/100', color: '#10b981', get: (m: any) => m.env_green_ratio ?? 0 },
    { label: 'Transit Access', value: `${displayMetrics.transitAccess}`, before: `${BEFORE.transitAccess}`, icon: '🚌', unit: '/100', color: '#8b5cf6', get: (m: any) => m.mobility_transit_coverage ?? 0 },
    { label: 'Equity Score', value: `${displayMetrics.equityScore}`, before: `${BEFORE.equityScore}`, icon: '⚖️', unit: '/100', color: '#f59e0b', get: (m: any) => Math.round(100 - (m.equity_infra_gini ?? 50)) },
    { label: '15-Min City Score', value: `${displayMetrics.fifteenMinScore}`, before: `${BEFORE.fifteenMinScore}`, icon: '🏘️', unit: '/100', color: '#17A589', get: (m: any) => m.mobility_walkability ?? 0 },
    { label: 'Service Gaps Fixed', value: `${displayMetrics.serviceGapsFixed}`, before: `${BEFORE.serviceGapsFixed}`, icon: '✅', unit: ' gaps', color: '#10b981', get: (m: any) => Math.max(0, Math.round((m.equity_hosp_coverage - 55) / 6)) },
  ]
  return (
    <div>
      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 10 }}>Community Impact Metrics</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {cards.map((card) => (
          <button key={card.label} onClick={onOpen} style={{ textAlign: 'left', padding: '10px 10px', borderRadius: 10, border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-panel)', cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13 }}>{card.icon}</span>
              {aiPlanApplied && card.value !== card.before && <span style={{ fontSize: 9, color: '#10b981', fontWeight: 700 }}>↑</span>}
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: card.color, lineHeight: 1, marginTop: 4 }}>
              {card.value}<span style={{ fontSize: 10, fontWeight: 400, color: 'var(--color-text-muted)' }}>{(card as any).unit}</span>
            </div>
            <div style={{ fontSize: 9, color: 'var(--color-text-muted)', marginTop: 2 }}>{card.label}</div>
            {aiPlanApplied && card.value !== card.before && <div style={{ fontSize: 9, color: 'var(--color-text-muted)', marginTop: 1 }}>was {card.before}</div>}
            <MiniSparkline data={history.map(card.get)} color={card.color} />
          </button>
        ))}
      </div>
    </div>
  )
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const path = useMemo(() => {
    if (data.length < 2) return ''
    const x = d3.scaleLinear().domain([0, data.length - 1]).range([0, 120])
    const y = d3.scaleLinear().domain(d3.extent(data) as [number, number]).range([18, 0]).nice()
    return d3.line<number>().x((_, i) => x(i)).y((d) => y(d))(data) ?? ''
  }, [data])
  return <svg width="100%" height={18} viewBox="0 0 120 18" style={{ marginTop: 4 }}><path d={path} fill="none" stroke={color} strokeWidth="1.5" opacity="0.6" /></svg>
}

// ── Equity Panel ──────────────────────────────────────────────────────────────
function EquityPanel({ districts, aiPlanApplied }: { districts: typeof UNDERSERVED_DISTRICTS; aiPlanApplied: boolean }) {
  return (
    <div>
      <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', marginBottom: 12 }}>
        <div style={{ fontSize: 10, color: '#ef4444', fontWeight: 700, textTransform: 'uppercase', marginBottom: 3 }}>Most Underserved District</div>
        <div style={{ color: 'white', fontWeight: 700, fontSize: 14 }}>South Emergency Gap</div>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: 12, marginTop: 2 }}>22,000 residents · No clinic within 3 miles</div>
        <div style={{ color: '#ef4444', fontSize: 12, marginTop: 4, fontWeight: 600 }}>
          Equity Score: 49 → {aiPlanApplied ? <span style={{ color: '#10b981' }}>86 ✓</span> : '?'}
        </div>
      </div>

      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>All Underserved Districts</div>
      {districts.map((d) => (
        <div key={d.name} style={{ marginBottom: 10, padding: 12, borderRadius: 10, border: `1px solid ${d.color}33`, background: `${d.color}0A` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
            <span style={{ color: 'white', fontWeight: 700, fontSize: 12 }}>{d.name}</span>
            <span style={{ color: d.color, fontSize: 10, fontWeight: 700 }}>{d.residents.toLocaleString()}</span>
          </div>
          <div style={{ color: 'var(--color-text-secondary)', fontSize: 11, marginBottom: 5 }}>{d.issue}</div>
          <div style={{ color: d.color, fontSize: 11, fontWeight: 600, marginBottom: 6 }}>→ {d.fix}</div>
          <div style={{ fontSize: 9, color: 'var(--color-text-muted)', marginBottom: 3 }}>
            Equity improvement: {aiPlanApplied ? `+${d.equityGain} pts ✓` : `+${d.equityGain} pts (projected)`}
          </div>
          <div style={{ height: 3, borderRadius: 999, background: 'var(--color-bg-card)' }}>
            <div style={{ width: aiPlanApplied ? `${Math.min(100, d.equityGain * 2.2)}%` : '0%', height: '100%', background: d.color, borderRadius: 999, transition: 'width 0.8s ease' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Report Panel ──────────────────────────────────────────────────────────────
function ReportPanel({ city, aiPlanApplied }: any) {
  const [generated, setGenerated] = useState(false)
  const [loading, setLoading] = useState(false)

  const generate = () => {
    setLoading(true)
    setTimeout(() => { setLoading(false); setGenerated(true) }, 1100)
  }

  const cityName = city?.name ?? 'Fremon'

  if (!generated) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 40 }}>
        <div style={{ fontSize: 44, marginBottom: 12 }}>📄</div>
        <div style={{ color: 'white', fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Community Infrastructure Plan</div>
        <div style={{ color: 'var(--color-text-muted)', fontSize: 12, lineHeight: 1.6, marginBottom: 24 }}>
          Generate a public-friendly report that residents and city officials can present at planning meetings.
        </div>
        <button
          onClick={generate}
          disabled={loading}
          style={{ width: '100%', height: 46, borderRadius: 10, background: 'linear-gradient(135deg,#1D6FA8,#17A589)', border: 'none', color: 'white', fontSize: 14, fontWeight: 700, cursor: loading ? 'wait' : 'pointer' }}
        >
          {loading ? 'Generating...' : 'Generate Community Report'}
        </button>
      </div>
    )
  }

  return (
    <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
      <div style={{ color: 'white', fontWeight: 800, fontSize: 15, marginBottom: 2 }}>Community Infrastructure Plan</div>
      <div style={{ color: 'var(--color-text-muted)', fontSize: 10, marginBottom: 14 }}>{cityName}, CA · CivicPlan AI · 2025</div>

      {[
        { title: 'Executive Summary', body: `CivicPlan AI analyzed ${cityName}'s infrastructure and identified 4 critical service gaps affecting 74,000 residents. This plan improves Community Health from ${BEFORE.cityHealth} to ${AFTER.cityHealth}/100 and raises the Equity Score from ${BEFORE.equityScore} to ${AFTER.equityScore}/100.` },
        { title: 'Community Need', body: `${cityName} is one of California's fastest-growing suburbs, adding thousands of new residents annually. Without proactive investment, growth creates unequal access to clinics, schools, transit, and parks — especially for families, seniors, and children in southern and eastern districts.` },
        { title: 'Main Service Gaps', body: UNDERSERVED_DISTRICTS.map((d) => `${d.name}: ${d.issue} (${d.residents.toLocaleString()} residents affected)`).join(' · ') },
        { title: 'Recommended Investments', body: AI_RECOMMENDATIONS.map((r, i) => `${i + 1}. ${r.title} — Est. ${r.cost}`).join(' · ') },
        { title: 'Who Benefits', body: `All 74,000 residents benefit from improved City Health. Specifically: 22,000 residents gain clinic access; 11,000 students gain school capacity; 9,500 residents gain transit; 8,200 families gain park access.` },
        { title: 'Before & After', body: `City Health: ${BEFORE.cityHealth} → ${AFTER.cityHealth} · Equity Score: ${BEFORE.equityScore} → ${AFTER.equityScore} · Emergency Access: ${BEFORE.emergencyAccess} → ${AFTER.emergencyAccess} · 15-Min City: ${BEFORE.fifteenMinScore} → ${AFTER.fifteenMinScore}` },
        { title: 'Estimated Cost', body: 'Total estimated public investment: $14M across 4 infrastructure projects over 3 years. Federal infrastructure grant eligibility: est. $6–8M.' },
        { title: 'Next Steps', body: '1. Present plan to City Council Planning Committee. 2. Open 30-day public comment period. 3. Issue RFP for clinic site and school expansion. 4. Apply for federal equity infrastructure grants. 5. Begin community engagement in southern districts.' },
      ].map(({ title, body }) => (
        <div key={title} style={{ marginBottom: 12 }}>
          <div style={{ color: '#60A5FA', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{title}</div>
          <div>{body}</div>
        </div>
      ))}

      <div style={{ marginTop: 14, padding: 10, borderRadius: 8, background: 'rgba(46,134,193,0.08)', border: '1px solid rgba(46,134,193,0.2)', fontSize: 10, color: 'var(--color-text-muted)', textAlign: 'center' }}>
        Generated by CivicPlan AI · HackAmerica 2025 · For informational purposes only
      </div>
    </div>
  )
}
