import { motion } from 'framer-motion'
import { useCityStore } from '@/stores/cityStore'
import { STATIC_CITIES } from '@/data/staticCities'

interface Props {
  onEnter: () => void
}

export function LandingScreen({ onEnter }: Props) {
  const selectCity = useCityStore((state) => state.selectCity)

  const handleDemo = () => {
    const fremon = STATIC_CITIES.find((c) => c.id === 'fremon')
    if (fremon) selectCity(fremon)
    onEnter()
  }

  return (
    <div style={{ position: 'relative', height: '100vh', overflow: 'hidden', background: '#0A0E1A' }}>
      <AnimatedMap />
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 24 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ width: 'min(560px, 100%)', borderRadius: 20, padding: '44px 40px', textAlign: 'center', background: 'rgba(10,14,26,0.88)', backdropFilter: 'blur(16px)', border: '1px solid rgba(46,134,193,0.3)', boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
        >
          <Logo large />

          <p style={{ margin: '14px 0 6px', color: '#60A5FA', fontSize: 16, fontWeight: 600, letterSpacing: 0.3 }}>
            AI infrastructure planning for stronger American communities.
          </p>

          <p style={{ margin: '0 0 32px', color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.6 }}>
            Visualize where clinics, schools, parks, transit, and housing support are needed as cities grow. Built for HackAmerica.
          </p>

          <button
            onClick={handleDemo}
            style={{ width: '100%', height: 52, borderRadius: 12, background: 'linear-gradient(135deg, #1D6FA8, #17A589)', border: 'none', color: 'white', fontSize: 16, fontWeight: 700, cursor: 'pointer', marginBottom: 12, letterSpacing: 0.3, transition: 'opacity 0.2s' }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            Explore Fremon Community Plan
          </button>

          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>
            Fremon, CA — A fast-growing American suburb facing infrastructure pressure
          </p>

          <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { icon: '🏥', label: 'Clinic Access' },
              { icon: '🏫', label: 'School Coverage' },
              { icon: '🚌', label: 'Transit Equity' },
            ].map(({ icon, label }) => (
              <div key={label} style={{ padding: '12px 8px', borderRadius: 10, background: 'rgba(46,134,193,0.1)', border: '1px solid rgba(46,134,193,0.2)' }}>
                <div style={{ fontSize: 22 }}>{icon}</div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: 12 }}>
        HackAmerica 2025 &middot; Civic Good Track &middot; Built with Claude AI
      </div>
    </div>
  )
}

export function Logo({ large = false }: { large?: boolean }) {
  const size = large ? 52 : 24
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: large ? 14 : 8 }}>
      <svg width={size} height={size} viewBox="0 0 52 52" aria-hidden="true">
        <defs>
          <linearGradient id="civic-logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2E86C1" />
            <stop offset="100%" stopColor="#17A589" />
          </linearGradient>
        </defs>
        <ellipse cx="26" cy="24" rx="16" ry="6" fill="none" stroke="url(#civic-logo-grad)" strokeWidth="2.5" />
        <path d="M10 24 Q10 14 26 10 Q42 14 42 24" fill="url(#civic-logo-grad)" opacity="0.2" />
        <rect x="14" y="24" width="24" height="14" rx="1" fill="url(#civic-logo-grad)" opacity="0.3" />
        <rect x="12" y="37" width="28" height="3" rx="1.5" fill="url(#civic-logo-grad)" />
        <line x1="26" y1="10" x2="26" y2="4" stroke="url(#civic-logo-grad)" strokeWidth="2" />
        <circle cx="26" cy="3" r="2" fill="url(#civic-logo-grad)" />
        {[17, 22, 30, 35].map((x) => (
          <rect key={x} x={x} y={25} width="2" height="12" fill="url(#civic-logo-grad)" opacity="0.7" />
        ))}
      </svg>
      <div style={{ textAlign: 'left' }}>
        <div style={{ color: 'white', fontSize: large ? 32 : 15, fontWeight: 800, lineHeight: 1 }}>
          CivicPlan AI
        </div>
        {large && (
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, marginTop: 3, fontWeight: 500 }}>
            Community Infrastructure Planner
          </div>
        )}
      </div>
    </div>
  )
}

function AnimatedMap() {
  const gridLines = Array.from({ length: 12 }, (_, i) => i)
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.18 }} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
      {gridLines.map((i) => (
        <line key={`h${i}`} x1="0" y1={i * 60} x2="1200" y2={i * 60} stroke="#2E86C1" strokeWidth="0.5" />
      ))}
      {Array.from({ length: 20 }, (_, i) => i).map((i) => (
        <line key={`v${i}`} x1={i * 65} y1="0" x2={i * 65} y2="700" stroke="#2E86C1" strokeWidth="0.5" />
      ))}
      {[
        { cx: 320, cy: 280, r: 80, color: '#ef4444' },
        { cx: 700, cy: 350, r: 60, color: '#f59e0b' },
        { cx: 950, cy: 200, r: 70, color: '#ef4444' },
      ].map(({ cx, cy, r, color }, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="6 3" opacity="0.6" />
      ))}
      {[
        { x: 320, y: 280, color: '#ef4444' },
        { x: 700, y: 350, color: '#f59e0b' },
        { x: 950, y: 200, color: '#ef4444' },
        { x: 500, y: 180, color: '#17A589' },
        { x: 150, y: 420, color: '#17A589' },
      ].map(({ x, y, color }, i) => (
        <circle key={i} cx={x} cy={y} r="6" fill={color} opacity="0.7" />
      ))}
    </svg>
  )
}
