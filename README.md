# CivicPlan AI

**AI infrastructure planning for stronger American communities.**

Built for **HackAmerica 2025** — Civic Good Track.

---

## What It Does

CivicPlan AI helps communities visualize where clinics, schools, parks, transit, and housing support are needed as cities grow. It analyzes infrastructure gaps using AI and generates public investment plans that local governments and residents can act on.

---

## Core Demo Flow

1. **Land on Fremon** — A fast-growing American suburb facing infrastructure pressure. The map shows existing infrastructure and highlights red underserved zones (service gaps).

2. **Explore AI Copilot** — The top problem is detected automatically: *South Emergency Gap lacks clinic coverage.* 22,000 projected residents lack nearby clinic access.

3. **Review Recommendations** — Four civic investments ranked by impact:
   - 🏥 South Emergency Gap Clinic ($4.2M)
   - 🏫 East Education Capacity Expansion ($6.8M)
   - 🚌 North Transit Corridor Extension ($1.9M)
   - 🌳 Central Community Green Space ($1.1M)

4. **Apply AI Plan** — Click "Apply AI Infrastructure Plan." City Health improves from 61 → 82. The map updates: red gaps improve, coverage expands.

5. **Generate Public Comment** — Each recommendation has a "Generate Public Comment" button producing a paragraph a resident could say at a city council meeting.

6. **View Equity Lens** — See which districts are most underserved (South Emergency Gap, East Education District, North Transit Gap, Central Green Space Gap) with equity improvement scores.

7. **Generate Community Report** — One-click public infrastructure report with Executive Summary, Who Benefits, Before/After Metrics, Cost Estimates, and Next Steps.

---

## Community Impact Metrics

| Metric | Before | After |
|---|---|---|
| Residents Served | 41,000 | 74,000 |
| Students Served | 8,200 | 14,800 |
| Emergency Access | 55/100 | 79/100 |
| Park Access | 48/100 | 71/100 |
| Transit Access | 42/100 | 68/100 |
| Equity Score | 49/100 | 86/100 |
| City Health Score | 61/100 | 82/100 |
| 15-Min City Score | 54/100 | 79/100 |
| Service Gaps Fixed | 0 | 4 |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Map | MapLibre GL (OpenFreeMap tiles) |
| State | Zustand |
| Animation | Framer Motion |
| Charts | D3.js |
| Styling | Tailwind CSS + CSS custom properties |
| AI Layer | Claude AI (Anthropic) |
| Offline Mode | Full demo runs without backend |

---

## Setup Instructions

```bash
# Clone or navigate to the project
cd civicplan-ai

# Install dependencies
npm install

# Start development server
npm run dev
```

The app runs fully in **offline mode** — no backend or API keys required for the demo. The Fremon community plan loads automatically.

### Optional: Map tiles (better map visuals)
By default, the app uses free OpenFreeMap tiles. For higher-quality satellite imagery, add a Mapbox token:

```bash
cp .env.example .env
# Add your VITE_MAPBOX_TOKEN to .env
```

### Optional: Claude AI integration
For live AI narrative explanations (currently stubbed), add your Anthropic API key:
```bash
VITE_ANTHROPIC_API_KEY=your_key_here
```

---

## Project Structure

```
civicplan-ai/
├── src/
│   ├── App.tsx                         # Root app, offline simulation loop
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── Sidebar.tsx             # AI Copilot, Impact Metrics, Equity, Report panels
│   │   │   ├── ControlBar.tsx          # CivicPlan AI header, year scrubber
│   │   │   └── ...
│   │   ├── Map/
│   │   │   ├── MapContainer.tsx        # MapLibre map, landmark + gap rendering
│   │   │   └── MiniMetricsPanel.tsx    # Corner metrics (City Health, Equity, etc.)
│   │   └── UI/
│   │       └── LandingScreen.tsx       # Civic landing + Logo
│   ├── data/
│   │   └── staticCities.ts             # Fremon city definition + landmarks + gaps
│   └── stores/                         # Zustand state (city, simulation, UI)
└── README.md
```

---

## Hackathon Submission Summary

**Project:** CivicPlan AI
**Track:** Civic Good
**Event:** HackAmerica 2025

**Pitch:**
CivicPlan AI analyzed Fremon, a fast-growing American suburb, detected unequal access to clinics, schools, transit, and green space, then generated a public infrastructure plan that improves City Health from 61 to 82 and serves 74,000 residents.

**Why it matters:**
Growing American suburbs face a silent crisis: infrastructure that can't keep up with population growth, leaving families in new housing zones without clinics, schools, or transit access. CivicPlan AI makes this invisible problem visible — and gives communities, planners, and city councils the tools to act.

**What's unique:**
- Civic framing: every metric speaks to families, students, seniors, and commuters — not just planners
- Public comment generator: lowers the barrier for residents to participate in local democracy
- Equity lens: highlights the most underserved districts and the specific fix for each
- One-click community report: exportable for city council meetings
- Runs fully offline — no backend required for demo

---

## Team

Built with ❤️ for HackAmerica 2025.
