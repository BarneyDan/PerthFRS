# Perth FRS — Fire Station Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fire station dashboard web app with 7 draggable widgets, full-page views, and an admin panel for data entry.

**Architecture:** Next.js 15 App Router with a data-provider abstraction that swaps between localStorage (dev) and Supabase (prod). Dashboard uses react-grid-layout for draggable widgets. TanStack Query handles polling. Glass morphism UI with light/dark themes.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, TanStack Query v5, react-grid-layout, Framer Motion, next-themes, Lucide React, Vitest, React Testing Library

**Spec:** `docs/superpowers/specs/2026-03-25-fire-station-dashboard-design.md`

---

## File Map

```
src/
├── app/
│   ├── layout.tsx                    # Root layout: fonts, QueryProvider, ThemeProvider
│   ├── page.tsx                      # Dashboard page (renders DashboardGrid)
│   ├── crew/page.tsx                 # Crew full page
│   ├── faults/page.tsx               # Faults full page
│   ├── orders/page.tsx               # Orders full page
│   ├── handover/page.tsx             # Handover full page
│   ├── calendar/page.tsx             # Calendar full page
│   ├── works/page.tsx                # Works full page
│   ├── weather/page.tsx              # Weather full page
│   └── admin/
│       ├── layout.tsx                # Admin layout with sidebar
│       ├── page.tsx                  # Admin home / overview
│       ├── crew/page.tsx             # Admin crew CRUD
│       ├── faults/page.tsx           # Admin faults CRUD
│       ├── orders/page.tsx           # Admin orders CRUD
│       ├── handover/page.tsx         # Admin handover CRUD
│       ├── calendar/page.tsx         # Admin calendar CRUD
│       └── works/page.tsx            # Admin works CRUD
├── components/
│   ├── providers/
│   │   └── QueryProvider.tsx         # TanStack Query client provider (client component)
│   ├── dashboard/
│   │   ├── DashboardGrid.tsx         # react-grid-layout wrapper with layout persistence
│   │   ├── WidgetCard.tsx            # Glass morphism card container
│   │   └── widgets/
│   │       ├── CrewWidget.tsx
│   │       ├── FaultsWidget.tsx
│   │       ├── OrdersWidget.tsx
│   │       ├── HandoverWidget.tsx
│   │       ├── CalendarWidget.tsx
│   │       ├── WorksWidget.tsx
│   │       └── WeatherWidget.tsx
│   ├── full-page/
│   │   ├── BackToDashboard.tsx       # Shared back navigation button
│   │   ├── CrewFullPage.tsx
│   │   ├── FaultsFullPage.tsx
│   │   ├── OrdersFullPage.tsx
│   │   ├── HandoverFullPage.tsx
│   │   ├── CalendarFullPage.tsx
│   │   ├── WorksFullPage.tsx
│   │   └── WeatherFullPage.tsx
│   ├── admin/
│   │   ├── AdminSidebar.tsx
│   │   ├── AdminDataTable.tsx        # Reusable data table for admin CRUD
│   │   └── forms/
│   │       ├── CrewForm.tsx
│   │       ├── ApplianceForm.tsx
│   │       ├── FaultForm.tsx
│   │       ├── OrderForm.tsx
│   │       ├── HandoverForm.tsx
│   │       ├── CalendarEventForm.tsx
│   │       ├── ShiftRosterForm.tsx
│   │       └── WorksForm.tsx
│   ├── ui/                           # shadcn/ui components (added via CLI)
│   ├── Header.tsx
│   └── ThemeToggle.tsx
├── lib/
│   ├── data/
│   │   ├── types.ts                  # All TypeScript interfaces
│   │   ├── provider.ts              # DataProvider interface
│   │   ├── local-provider.ts        # localStorage implementation
│   │   ├── supabase-provider.ts     # Supabase implementation (stub until prod)
│   │   ├── seed-data.ts             # Realistic sample data
│   │   └── index.ts                 # Factory: returns provider based on env
│   └── queries/
│       ├── use-crew.ts
│       ├── use-faults.ts
│       ├── use-orders.ts
│       ├── use-handover.ts
│       ├── use-calendar.ts
│       ├── use-works.ts
│       └── use-weather.ts
├── styles/
│   └── globals.css                   # CSS variables, theme, noise texture, base styles
└── __tests__/
    ├── lib/
    │   ├── types.test.ts
    │   ├── local-provider.test.ts
    │   └── seed-data.test.ts
    └── components/
        ├── Header.test.tsx
        ├── WidgetCard.test.tsx
        └── DashboardGrid.test.tsx
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `.env.local`, `.gitignore`, `public/noise.svg`

- [ ] **Step 1: Create Next.js project**

Run from `c:/Users/runba/PerthFRS-`:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```
When prompted, accept defaults. This creates the Next.js skeleton with Tailwind CSS.

- [ ] **Step 2: Install dependencies**

```bash
npm install @tanstack/react-query react-grid-layout framer-motion next-themes lucide-react @supabase/supabase-js
npm install -D @types/react-grid-layout vitest @testing-library/react @testing-library/jest-dom @vitejs/plugin-react jsdom
```

- [ ] **Step 3: Create Vitest config**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

Create `src/__tests__/setup.ts`:
```typescript
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 4: Create environment file**

Create `.env.local`:
```
NEXT_PUBLIC_DATA_SOURCE=local
```

- [ ] **Step 5: Create noise SVG texture**

Create `public/noise.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">
  <filter id="noise">
    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#noise)" opacity="0.03"/>
</svg>
```

- [ ] **Step 6: Add test script to package.json**

Add to `scripts` in `package.json`:
```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 7: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```
When prompted: select "New York" style, "Neutral" base colour, CSS variables: yes.

- [ ] **Step 8: Add core shadcn/ui components**

```bash
npx shadcn@latest add button card badge input label select table tabs dialog textarea separator dropdown-menu tooltip
```

- [ ] **Step 9: Verify project builds**

```bash
npm run build
```
Expected: Build succeeds with no errors.

- [ ] **Step 10: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Next.js project with dependencies"
```

---

### Task 2: TypeScript Types & Data Provider Interface

**Files:**
- Create: `src/lib/data/types.ts`, `src/lib/data/provider.ts`
- Test: `src/__tests__/lib/types.test.ts`

- [ ] **Step 1: Write type validation tests**

Create `src/__tests__/lib/types.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import type {
  CrewMember, Appliance, CrewAssignment, FaultRequest,
  StationOrder, HandoverChecklist, HandoverNote, CalendarEvent,
  ShiftRoster, WorksRequest, WeatherData, Shift
} from '@/lib/data/types'

describe('types', () => {
  it('CrewMember has all required fields', () => {
    const member: CrewMember = {
      id: '1',
      id_number: 'FF001',
      name: 'John Smith',
      rank: 'Station Officer',
      qualifications: ['BA', 'Driver'],
      al_group: 'A',
      platoon_sub: 'Sub1',
      platoon_temp: null,
      position_type: 'permanent',
      created_at: new Date().toISOString(),
    }
    expect(member.id_number).toBe('FF001')
    expect(member.al_group).toBe('A')
    expect(member.platoon_sub).toBe('Sub1')
    expect(member.platoon_temp).toBeNull()
    expect(member.position_type).toBe('permanent')
  })

  it('Appliance has only appliance_id and call_sign', () => {
    const appliance: Appliance = {
      appliance_id: '1',
      call_sign: 'PH431',
    }
    expect(Object.keys(appliance)).toHaveLength(2)
  })

  it('CrewAssignment references call_sign not appliance_id', () => {
    const assignment: CrewAssignment = {
      id: '1',
      crew_member_id: '1',
      call_sign: 'PH431',
      position: 'OIC',
      shift: 'day',
      is_present: true,
      assigned_at: new Date().toISOString(),
    }
    expect(assignment.call_sign).toBe('PH431')
    expect(assignment).not.toHaveProperty('appliance_id')
  })

  it('FaultRequest references appliance_id not call_sign', () => {
    const fault: FaultRequest = {
      id: '1',
      appliance_id: 'uuid-1',
      description: 'Pump leak',
      priority: 'urgent',
      status: 'open',
      reported_at: new Date().toISOString(),
    }
    expect(fault.appliance_id).toBe('uuid-1')
    expect(fault).not.toHaveProperty('call_sign')
  })

  it('ShiftRoster includes platoon', () => {
    const roster: ShiftRoster = {
      id: '1',
      date: '2026-03-25',
      shift_type: 'day',
      platoon: 'A',
      crew_members: ['uuid-1', 'uuid-2'],
    }
    expect(roster.platoon).toBe('A')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/__tests__/lib/types.test.ts
```
Expected: FAIL — module `@/lib/data/types` not found.

- [ ] **Step 3: Create types file**

Create `src/lib/data/types.ts`:
```typescript
// --- Core Entities ---

export type Shift = 'day' | 'night'
export type FaultPriority = 'urgent' | 'standard' | 'low'
export type FaultStatus = 'open' | 'in_progress' | 'resolved'
export type OrderStatus = 'requested' | 'approved' | 'ordered' | 'delivered'
export type WorksStatus = 'new' | 'in_progress' | 'completed'
export type WorksPriority = 'low' | 'medium' | 'high'
export type EventType = 'training' | 'drill' | 'inspection' | 'meeting' | 'other'

export interface CrewMember {
  id: string
  id_number: string
  name: string
  rank: string
  qualifications: string[]
  al_group: string | null
  platoon_sub: string | null
  platoon_temp: string | null
  position_type: string | null
  created_at: string
}

export interface Appliance {
  appliance_id: string
  call_sign: string
}

export interface CrewAssignment {
  id: string
  crew_member_id: string
  call_sign: string
  position: string
  shift: Shift
  is_present: boolean
  assigned_at: string
}

export interface FaultRequest {
  id: string
  appliance_id: string
  description: string
  priority: FaultPriority
  status: FaultStatus
  reported_at: string
}

export interface StationOrder {
  id: string
  item: string
  quantity: number
  status: OrderStatus
  requested_by: string
  requested_at: string
  updated_at: string
}

export interface HandoverChecklist {
  id: string
  shift_date: string
  shift_type: Shift
  items: { label: string; checked: boolean }[]
  updated_at: string
}

export interface HandoverNote {
  id: string
  shift_date: string
  shift_type: Shift
  author: string
  content: string
  created_at: string
}

export interface CalendarEvent {
  id: string
  title: string
  type: EventType
  start_time: string
  end_time: string | null
  description: string | null
}

export interface ShiftRoster {
  id: string
  date: string
  shift_type: Shift
  platoon: string
  crew_members: string[]
}

export interface WorksRequest {
  id: string
  title: string
  description: string
  status: WorksStatus
  priority: WorksPriority
  submitted_at: string
}

export interface WeatherData {
  current: {
    temperature: number
    condition: string
    icon: string
    wind_speed: number
    wind_direction: string
    humidity: number
    rain_chance: number
  }
  hourly: {
    time: string
    temperature: number
    condition: string
    rain_chance: number
  }[]
  daily: {
    date: string
    high: number
    low: number
    condition: string
    icon: string
    rain_chance: number
    wind_speed: number
    humidity: number
    uv_index: number
  }[]
}

// --- Filter Types ---

export interface FaultFilters {
  appliance_id?: string
  priority?: FaultPriority
  status?: FaultStatus
}

export interface OrderFilters {
  status?: OrderStatus
}

export interface WorksFilters {
  status?: WorksStatus
  priority?: WorksPriority
}

export interface DateRange {
  start: string
  end: string
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/__tests__/lib/types.test.ts
```
Expected: All tests PASS.

- [ ] **Step 5: Create DataProvider interface**

Create `src/lib/data/provider.ts`:
```typescript
import type {
  CrewMember, Appliance, CrewAssignment, FaultRequest,
  StationOrder, HandoverChecklist, HandoverNote, CalendarEvent,
  ShiftRoster, WorksRequest, WeatherData,
  Shift, FaultFilters, OrderFilters, WorksFilters, DateRange
} from './types'

export interface DataProvider {
  // Crew
  getCrewMembers(): Promise<CrewMember[]>
  createCrewMember(data: Omit<CrewMember, 'id' | 'created_at'>): Promise<CrewMember>
  updateCrewMember(id: string, data: Partial<CrewMember>): Promise<void>
  deleteCrewMember(id: string): Promise<void>

  // Appliances
  getAppliances(): Promise<Appliance[]>
  createAppliance(data: Omit<Appliance, 'appliance_id'>): Promise<Appliance>
  deleteAppliance(appliance_id: string): Promise<void>

  // Crew Assignments
  getCrewAssignments(shift: Shift): Promise<CrewAssignment[]>
  updateCrewAssignment(id: string, data: Partial<CrewAssignment>): Promise<void>
  createCrewAssignment(data: Omit<CrewAssignment, 'id' | 'assigned_at'>): Promise<CrewAssignment>
  deleteCrewAssignment(id: string): Promise<void>
  togglePresence(assignmentId: string, isPresent: boolean): Promise<void>

  // Fault Requests
  getFaultRequests(filters?: FaultFilters): Promise<FaultRequest[]>
  createFaultRequest(data: Omit<FaultRequest, 'id' | 'reported_at'>): Promise<FaultRequest>
  updateFaultRequest(id: string, data: Partial<FaultRequest>): Promise<void>
  deleteFaultRequest(id: string): Promise<void>

  // Station Orders
  getStationOrders(filters?: OrderFilters): Promise<StationOrder[]>
  createStationOrder(data: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>): Promise<StationOrder>
  updateStationOrder(id: string, data: Partial<StationOrder>): Promise<void>
  deleteStationOrder(id: string): Promise<void>

  // Handover
  getHandoverChecklist(shiftDate: string, shiftType: Shift): Promise<HandoverChecklist | null>
  upsertHandoverChecklist(data: Omit<HandoverChecklist, 'id' | 'updated_at'>): Promise<HandoverChecklist>
  getHandoverNotes(shiftDate: string, shiftType?: Shift): Promise<HandoverNote[]>
  createHandoverNote(data: Omit<HandoverNote, 'id' | 'created_at'>): Promise<HandoverNote>
  deleteHandoverNote(id: string): Promise<void>

  // Calendar
  getCalendarEvents(range: DateRange): Promise<CalendarEvent[]>
  createCalendarEvent(data: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent>
  updateCalendarEvent(id: string, data: Partial<CalendarEvent>): Promise<void>
  deleteCalendarEvent(id: string): Promise<void>

  // Shift Roster
  getShiftRoster(range: DateRange): Promise<ShiftRoster[]>
  upsertShiftRoster(data: Omit<ShiftRoster, 'id'>): Promise<ShiftRoster>

  // Works Requests
  getWorksRequests(filters?: WorksFilters): Promise<WorksRequest[]>
  createWorksRequest(data: Omit<WorksRequest, 'id' | 'submitted_at'>): Promise<WorksRequest>
  updateWorksRequest(id: string, data: Partial<WorksRequest>): Promise<void>
  deleteWorksRequest(id: string): Promise<void>

  // Weather (read-only — fetched from external API)
  getWeather(location: string): Promise<WeatherData>
}
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/data/types.ts src/lib/data/provider.ts src/__tests__/lib/types.test.ts src/__tests__/setup.ts vitest.config.ts
git commit -m "feat: add TypeScript types and DataProvider interface"
```

---

### Task 3: Seed Data & localStorage Provider

**Files:**
- Create: `src/lib/data/seed-data.ts`, `src/lib/data/local-provider.ts`, `src/lib/data/index.ts`
- Test: `src/__tests__/lib/local-provider.test.ts`, `src/__tests__/lib/seed-data.test.ts`

- [ ] **Step 1: Write seed data tests**

Create `src/__tests__/lib/seed-data.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { seedData } from '@/lib/data/seed-data'

describe('seedData', () => {
  it('has crew members with required fields', () => {
    expect(seedData.crewMembers.length).toBeGreaterThan(0)
    seedData.crewMembers.forEach(m => {
      expect(m.id).toBeTruthy()
      expect(m.id_number).toBeTruthy()
      expect(m.name).toBeTruthy()
      expect(m.rank).toBeTruthy()
    })
  })

  it('has 3-5 appliances', () => {
    expect(seedData.appliances.length).toBeGreaterThanOrEqual(3)
    expect(seedData.appliances.length).toBeLessThanOrEqual(5)
  })

  it('has crew assignments referencing valid call_signs', () => {
    const validCallSigns = seedData.appliances.map(a => a.call_sign)
    seedData.crewAssignments.forEach(a => {
      expect(validCallSigns).toContain(a.call_sign)
    })
  })

  it('has fault requests referencing valid appliance_ids', () => {
    const validIds = seedData.appliances.map(a => a.appliance_id)
    seedData.faultRequests.forEach(f => {
      expect(validIds).toContain(f.appliance_id)
    })
  })

  it('has shift roster with platoon field', () => {
    seedData.shiftRoster.forEach(r => {
      expect(r.platoon).toBeTruthy()
    })
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/__tests__/lib/seed-data.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Create seed data**

Create `src/lib/data/seed-data.ts` with realistic fire station sample data. Include:
- 15+ crew members with varied ranks, id_numbers, al_groups, platoon_sub values, position_types
- 4 appliances (PH431, PH432, PH441, PH461)
- Crew assignments across appliances for day shift
- 5+ fault requests across appliances with mixed priorities/statuses
- 8+ station orders with mixed statuses
- A handover checklist with 6 items
- 3+ handover notes
- 8+ calendar events (training, drills, meetings)
- 2 shift roster entries with platoon
- 4+ works requests with mixed statuses
- Use `crypto.randomUUID()` style IDs (hardcoded UUIDs for determinism)

Full implementation — create the file with all seed data arrays exported as `seedData` object.

- [ ] **Step 4: Run seed data tests to verify they pass**

```bash
npx vitest run src/__tests__/lib/seed-data.test.ts
```
Expected: All PASS.

- [ ] **Step 5: Write localStorage provider tests**

Create `src/__tests__/lib/local-provider.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { LocalStorageProvider } from '@/lib/data/local-provider'
import type { Shift } from '@/lib/data/types'

// Mock localStorage for Vitest (jsdom provides it)
beforeEach(() => {
  localStorage.clear()
})

describe('LocalStorageProvider', () => {
  const provider = new LocalStorageProvider()

  it('seeds data on first getCrewMembers call', async () => {
    const members = await provider.getCrewMembers()
    expect(members.length).toBeGreaterThan(0)
  })

  it('returns crew assignments for a shift', async () => {
    const assignments = await provider.getCrewAssignments('day')
    expect(assignments.length).toBeGreaterThan(0)
    assignments.forEach(a => expect(a.shift).toBe('day'))
  })

  it('togglePresence updates is_present', async () => {
    const assignments = await provider.getCrewAssignments('day')
    const first = assignments[0]
    await provider.togglePresence(first.id, false)
    const updated = await provider.getCrewAssignments('day')
    const changed = updated.find(a => a.id === first.id)
    expect(changed?.is_present).toBe(false)
  })

  it('creates and retrieves fault requests', async () => {
    const fault = await provider.createFaultRequest({
      appliance_id: 'test-id',
      description: 'Test fault',
      priority: 'urgent',
      status: 'open',
    })
    expect(fault.id).toBeTruthy()
    const all = await provider.getFaultRequests()
    expect(all.find(f => f.id === fault.id)).toBeTruthy()
  })

  it('filters fault requests by status', async () => {
    const open = await provider.getFaultRequests({ status: 'open' })
    open.forEach(f => expect(f.status).toBe('open'))
  })

  it('returns appliances', async () => {
    const appliances = await provider.getAppliances()
    expect(appliances.length).toBeGreaterThan(0)
    appliances.forEach(a => {
      expect(a.appliance_id).toBeTruthy()
      expect(a.call_sign).toBeTruthy()
    })
  })
})
```

- [ ] **Step 6: Run provider tests to verify they fail**

```bash
npx vitest run src/__tests__/lib/local-provider.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 7: Implement localStorage provider**

Create `src/lib/data/local-provider.ts`. This class implements the `DataProvider` interface. Key patterns:
- On first access of any collection, check `localStorage.getItem('pfrs_<collection>')`. If null, seed from `seed-data.ts`.
- All reads: `JSON.parse(localStorage.getItem(...))` with filtering.
- All writes: parse → modify → `localStorage.setItem(...)`.
- `getWeather` should return mock weather data (localStorage doesn't call external APIs).
- Generate IDs with `crypto.randomUUID()`.
- Add timestamps via `new Date().toISOString()`.

Implement all methods from the `DataProvider` interface.

- [ ] **Step 8: Create provider factory**

Create `src/lib/data/index.ts`:
```typescript
import type { DataProvider } from './provider'
import { LocalStorageProvider } from './local-provider'

let provider: DataProvider | null = null

export function getDataProvider(): DataProvider {
  if (!provider) {
    const source = process.env.NEXT_PUBLIC_DATA_SOURCE || 'local'
    if (source === 'supabase') {
      // TODO: implement when deploying to production
      throw new Error('Supabase provider not yet implemented. Set NEXT_PUBLIC_DATA_SOURCE=local')
    }
    provider = new LocalStorageProvider()
  }
  return provider
}

export type { DataProvider } from './provider'
export * from './types'
```

- [ ] **Step 9: Run all provider tests**

```bash
npx vitest run src/__tests__/lib/
```
Expected: All tests PASS.

- [ ] **Step 10: Commit**

```bash
git add src/lib/data/ src/__tests__/lib/
git commit -m "feat: add seed data and localStorage provider"
```

---

### Task 4: Global Styles & Theme System

**Files:**
- Create/Modify: `src/styles/globals.css`

- [ ] **Step 1: Write globals.css with theme variables**

Replace `src/styles/globals.css` (or `src/app/globals.css` depending on scaffolding) with the full theme system from the spec:

```css
@import "tailwindcss";

/* --- Light Theme (default) --- */
:root {
  --bg-base: #F2F0ED;
  --bg-surface: rgba(255, 255, 255, 0.72);
  --bg-surface-hover: rgba(255, 255, 255, 0.88);
  --border-subtle: rgba(0, 0, 0, 0.06);
  --border-card: rgba(0, 0, 0, 0.08);

  --text-primary: #1A1A1A;
  --text-secondary: #6B6B6B;
  --text-muted: #9E9E9E;

  --accent-red: #C8352E;
  --accent-red-soft: rgba(200, 53, 46, 0.08);
  --accent-blue: #2563EB;
  --accent-green: #16A34A;
  --accent-amber: #D97706;
  --accent-red-alert: #DC2626;

  --shadow-ambient: 0 8px 32px rgba(0, 0, 0, 0.04);
  --shadow-direct: 0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-contact: 0 1px 2px rgba(0, 0, 0, 0.08);
  --shadow-lifted: 0 12px 40px rgba(0, 0, 0, 0.08);

  --radius-card: 16px;
  --radius-inner: 10px;
  --radius-badge: 8px;
}

/* --- Dark Theme (Navy) --- */
[data-theme="dark"] {
  --bg-base: #0B1623;
  --bg-surface: rgba(22, 42, 62, 0.72);
  --bg-surface-hover: rgba(22, 42, 62, 0.88);
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-card: rgba(100, 181, 246, 0.12);

  --text-primary: #F0F0F0;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;

  --accent-red: #EF5350;
  --accent-blue: #64B5F6;
  --accent-green: #66BB6A;
  --accent-amber: #FFB74D;
  --accent-red-alert: #F44336;

  --shadow-ambient: 0 8px 32px rgba(0, 0, 0, 0.3);
  --shadow-direct: 0 2px 8px rgba(0, 0, 0, 0.4);
  --shadow-lifted: 0 12px 40px rgba(0, 0, 0, 0.4), 0 0 1px rgba(100, 181, 246, 0.2);
}

/* --- Base --- */
body {
  background-color: var(--bg-base);
  color: var(--text-primary);
  font-family: var(--font-dm-sans), system-ui, sans-serif;
  transition: background-color 0.4s ease, color 0.4s ease;
}

/* Noise texture overlay */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url('/noise.svg');
  background-repeat: repeat;
  opacity: 0.03;
  pointer-events: none;
  z-index: 9999;
}

/* Radial gradient background */
body::after {
  content: '';
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.04) 100%);
  pointer-events: none;
  z-index: -1;
}

/* --- Glass Card --- */
.glass-card {
  background: var(--bg-surface);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border-card);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-ambient), var(--shadow-direct);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.4s ease;
}

.glass-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lifted);
  background: var(--bg-surface-hover);
}

/* --- Status Badges --- */
.badge-urgent { background: rgba(220, 38, 38, 0.1); color: var(--accent-red-alert); }
.badge-standard { background: rgba(217, 119, 6, 0.1); color: var(--accent-amber); }
.badge-low { background: rgba(22, 163, 74, 0.1); color: var(--accent-green); }
.badge-present { background: rgba(22, 163, 74, 0.1); color: var(--accent-green); }
.badge-absent { background: rgba(158, 158, 158, 0.1); color: var(--text-muted); }
.badge-new { background: rgba(37, 99, 235, 0.1); color: var(--accent-blue); }
.badge-in-progress { background: rgba(217, 119, 6, 0.1); color: var(--accent-amber); }
.badge-completed { background: rgba(22, 163, 74, 0.1); color: var(--accent-green); }

/* --- Widget Header --- */
.widget-title {
  font-family: var(--font-outfit), system-ui, sans-serif;
  font-weight: 600;
  border-left: 3px solid var(--accent-red);
  padding-left: 0.75rem;
  font-size: clamp(0.875rem, 1vw, 1.125rem);
}

/* --- Staggered Load Animation --- */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.widget-animate {
  animation: fadeInUp 0.4s ease-out forwards;
  opacity: 0;
}

/* --- Data Refresh Transition --- */
.data-fade {
  transition: opacity 0.3s ease;
}

/* --- react-grid-layout overrides --- */
.react-grid-layout {
  position: relative;
}
.react-grid-item {
  transition: all 200ms ease;
}
.react-grid-item.react-draggable-dragging {
  z-index: 100;
  transition: none;
}
.react-grid-placeholder {
  background: var(--accent-red-soft) !important;
  border-radius: var(--radius-card) !important;
  border: 2px dashed var(--accent-red) !important;
  opacity: 0.3 !important;
}
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```
Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/styles/globals.css src/app/globals.css public/noise.svg
git commit -m "feat: add theme system with light/dark CSS variables and glass morphism"
```

---

### Task 5: Root Layout, Providers, Header & Theme Toggle

**Files:**
- Create: `src/components/providers/QueryProvider.tsx`, `src/components/Header.tsx`, `src/components/ThemeToggle.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Create QueryProvider**

Create `src/components/providers/QueryProvider.tsx`:
```tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        retry: 3,
        refetchOnWindowFocus: false, // wall-mounted display — no focus changes
      },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
```

- [ ] **Step 2: Create ThemeToggle**

Create `src/components/ThemeToggle.tsx`:
```tsx
'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) return <div className="w-9 h-9" /> // placeholder to avoid layout shift

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className="cursor-pointer"
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5" style={{ color: 'var(--accent-amber)' }} />
      ) : (
        <Moon className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} />
      )}
    </Button>
  )
}
```

- [ ] **Step 3: Create Header**

Create `src/components/Header.tsx`:
```tsx
'use client'

import { ThemeToggle } from './ThemeToggle'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function Header() {
  const [time, setTime] = useState('')
  const pathname = usePathname()
  const isSubPage = pathname !== '/' && !pathname.startsWith('/admin')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleDateString('en-AU', {
        weekday: 'short', day: 'numeric', month: 'short',
      }) + ' — ' + now.toLocaleTimeString('en-AU', {
        hour: '2-digit', minute: '2-digit',
      }))
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-14"
      style={{
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(12px)',
        borderBottom: '2px solid var(--accent-red)',
      }}
    >
      <div className="flex items-center gap-3">
        {isSubPage && (
          <Link
            href="/"
            className="flex items-center gap-1 text-sm hover:opacity-80 transition-opacity"
            style={{ color: 'var(--accent-red)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        )}
        <h1
          className="text-lg font-bold tracking-tight"
          style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
        >
          Perth FRS
        </h1>
      </div>

      <span className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
        {time}
      </span>

      <ThemeToggle />
    </header>
  )
}
```

- [ ] **Step 4: Write Header test**

Create `src/__tests__/components/Header.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Header } from '@/components/Header'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}))

// Mock next-themes
vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}))

describe('Header', () => {
  it('renders station name', () => {
    render(<Header />)
    expect(screen.getByText('Perth FRS')).toBeInTheDocument()
  })
})
```

- [ ] **Step 5: Update root layout**

Modify `src/app/layout.tsx`:
```tsx
import type { Metadata } from 'next'
import { Outfit, DM_Sans, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { QueryProvider } from '@/components/providers/QueryProvider'
import { Header } from '@/components/Header'
import './globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Perth FRS — Station Dashboard',
  description: 'Fire station information dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} ${dmSans.variable} ${jetbrainsMono.variable} antialiased`}>
        <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false}>
          <QueryProvider>
            <Header />
            <main className="pt-14">
              {children}
            </main>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 6: Run tests and build**

```bash
npx vitest run src/__tests__/components/Header.test.tsx
npm run build
```
Expected: Test PASS, build succeeds.

- [ ] **Step 7: Commit**

```bash
git add src/components/ src/app/layout.tsx
git commit -m "feat: add root layout with fonts, theme provider, header, and theme toggle"
```

---

### Task 6: TanStack Query Hooks

**Files:**
- Create: `src/lib/queries/use-crew.ts`, `use-faults.ts`, `use-orders.ts`, `use-handover.ts`, `use-calendar.ts`, `use-works.ts`, `use-weather.ts`

- [ ] **Step 1: Create crew query hooks**

Create `src/lib/queries/use-crew.ts`:
```tsx
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDataProvider } from '@/lib/data'
import type { Shift, CrewAssignment } from '@/lib/data/types'

const provider = getDataProvider()

export function useCrewMembers() {
  return useQuery({
    queryKey: ['crew-members'],
    queryFn: () => provider.getCrewMembers(),
    refetchInterval: 15_000,
  })
}

export function useAppliances() {
  return useQuery({
    queryKey: ['appliances'],
    queryFn: () => provider.getAppliances(),
    refetchInterval: 60_000,
  })
}

export function useCrewAssignments(shift: Shift) {
  return useQuery({
    queryKey: ['crew-assignments', shift],
    queryFn: () => provider.getCrewAssignments(shift),
    refetchInterval: 15_000,
  })
}

export function useTogglePresence() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ assignmentId, isPresent }: { assignmentId: string; isPresent: boolean }) =>
      provider.togglePresence(assignmentId, isPresent),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}

export function useUpdateCrewAssignment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CrewAssignment> }) =>
      provider.updateCrewAssignment(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['crew-assignments'] }),
  })
}
```

- [ ] **Step 2: Create remaining query hooks**

Create the following files, each following the same pattern as `use-crew.ts` — export a read hook with the appropriate `refetchInterval` from the spec (faults: 30s, orders: 60s, handover: 30s, calendar: 60s, works: 60s, weather: 300s), plus mutation hooks for create/update/delete that invalidate the relevant query keys:

- `src/lib/queries/use-faults.ts` — `useFaultRequests(filters?)`, `useCreateFault()`, `useUpdateFault()`, `useDeleteFault()`
- `src/lib/queries/use-orders.ts` — `useStationOrders(filters?)`, `useCreateOrder()`, `useUpdateOrder()`, `useDeleteOrder()`
- `src/lib/queries/use-handover.ts` — `useHandoverChecklist(date, type)`, `useHandoverNotes(date, type?)`, `useUpsertChecklist()`, `useCreateNote()`, `useDeleteNote()`
- `src/lib/queries/use-calendar.ts` — `useCalendarEvents(range)`, `useShiftRoster(range)`, `useCreateEvent()`, `useUpdateEvent()`, `useDeleteEvent()`, `useUpsertRoster()`
- `src/lib/queries/use-works.ts` — `useWorksRequests(filters?)`, `useCreateWorks()`, `useUpdateWorks()`, `useDeleteWorks()`
- `src/lib/queries/use-weather.ts` — `useWeather(location)`

- [ ] **Step 3: Verify build**

```bash
npm run build
```
Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/lib/queries/
git commit -m "feat: add TanStack Query hooks for all data domains"
```

---

### Task 7: WidgetCard & DashboardGrid

**Files:**
- Create: `src/components/dashboard/WidgetCard.tsx`, `src/components/dashboard/DashboardGrid.tsx`
- Test: `src/__tests__/components/WidgetCard.test.tsx`

- [ ] **Step 1: Write WidgetCard test**

Create `src/__tests__/components/WidgetCard.test.tsx`:
```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { WidgetCard } from '@/components/dashboard/WidgetCard'

describe('WidgetCard', () => {
  it('renders title with red left border', () => {
    render(<WidgetCard title="Test Widget" href="/test"><p>Content</p></WidgetCard>)
    expect(screen.getByText('Test Widget')).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders link to full page', () => {
    render(<WidgetCard title="Test" href="/test"><p>Content</p></WidgetCard>)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/test')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/__tests__/components/WidgetCard.test.tsx
```
Expected: FAIL.

- [ ] **Step 3: Create WidgetCard**

Create `src/components/dashboard/WidgetCard.tsx`:
```tsx
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface WidgetCardProps {
  title: string
  href: string
  children: ReactNode
  className?: string
  animationDelay?: number
}

export function WidgetCard({ title, href, children, className = '', animationDelay = 0 }: WidgetCardProps) {
  return (
    <div
      className={`glass-card widget-animate h-full flex flex-col overflow-hidden ${className}`}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="widget-title">{title}</h2>
        <Link
          href={href}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-[var(--border-subtle)]"
          aria-label={`View ${title} details`}
        >
          <ArrowUpRight className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
        </Link>
      </div>
      <div className="flex-1 px-4 pb-4 overflow-auto data-fade">
        {children}
      </div>
      {/* Clickable overlay to full page */}
      <Link href={href} className="absolute inset-0 z-10" aria-label={`Open ${title}`}>
        <span className="sr-only">Open {title}</span>
      </Link>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/__tests__/components/WidgetCard.test.tsx
```
Expected: PASS.

- [ ] **Step 5: Create DashboardGrid**

Create `src/components/dashboard/DashboardGrid.tsx`:
```tsx
'use client'

import { useState, useCallback, type ReactNode } from 'react'
import { Responsive, WidthProvider } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

const ResponsiveGridLayout = WidthProvider(Responsive)

const LAYOUT_STORAGE_KEY = 'pfrs_dashboard_layout'

// Default layout: Priority layout with crew position as hero
const DEFAULT_LAYOUT = [
  { i: 'crew',     x: 0, y: 0, w: 6, h: 2, minW: 4, minH: 2 },
  { i: 'weather',  x: 6, y: 0, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'faults',   x: 9, y: 0, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'orders',   x: 6, y: 1, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'handover', x: 9, y: 1, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'calendar', x: 0, y: 2, w: 4, h: 1, minW: 3, minH: 1 },
  { i: 'works',    x: 4, y: 2, w: 4, h: 1, minW: 2, minH: 1 },
]

function loadLayout() {
  if (typeof window === 'undefined') return DEFAULT_LAYOUT
  try {
    const saved = localStorage.getItem(LAYOUT_STORAGE_KEY)
    return saved ? JSON.parse(saved) : DEFAULT_LAYOUT
  } catch {
    return DEFAULT_LAYOUT
  }
}

interface DashboardGridProps {
  children: ReactNode[]
}

export function DashboardGrid({ children }: DashboardGridProps) {
  const [layout, setLayout] = useState(loadLayout)

  const onLayoutChange = useCallback((newLayout: typeof DEFAULT_LAYOUT) => {
    setLayout(newLayout)
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayout))
  }, [])

  return (
    <ResponsiveGridLayout
      className="react-grid-layout"
      layouts={{ lg: layout }}
      breakpoints={{ lg: 1200, md: 996, sm: 768 }}
      cols={{ lg: 12, md: 12, sm: 6 }}
      rowHeight={200}
      margin={[16, 16]}
      containerPadding={[24, 24]}
      onLayoutChange={onLayoutChange}
      isDraggable
      isResizable
      draggableHandle=".widget-title"
    >
      {children}
    </ResponsiveGridLayout>
  )
}
```

- [ ] **Step 6: Verify build**

```bash
npm run build
```
Expected: Build succeeds.

- [ ] **Step 7: Commit**

```bash
git add src/components/dashboard/ src/__tests__/components/WidgetCard.test.tsx
git commit -m "feat: add WidgetCard and DashboardGrid with draggable layout"
```

---

### Task 8: Dashboard Widgets (All 7)

**Files:**
- Create: `src/components/dashboard/widgets/CrewWidget.tsx`, `FaultsWidget.tsx`, `OrdersWidget.tsx`, `HandoverWidget.tsx`, `CalendarWidget.tsx`, `WorksWidget.tsx`, `WeatherWidget.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Create CrewWidget**

Create `src/components/dashboard/widgets/CrewWidget.tsx`:
```tsx
'use client'

import { useCrewAssignments, useAppliances } from '@/lib/queries/use-crew'
import { Badge } from '@/components/ui/badge'

export function CrewWidget() {
  const { data: assignments = [] } = useCrewAssignments('day')
  const { data: appliances = [] } = useAppliances()

  // Group assignments by call_sign
  const grouped = appliances.map(app => ({
    ...app,
    crew: assignments.filter(a => a.call_sign === app.call_sign),
  }))

  return (
    <div className="grid grid-cols-2 gap-3 h-full">
      {grouped.map(app => (
        <div
          key={app.call_sign}
          className="rounded-lg p-3"
          style={{ background: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-xs font-bold font-mono"
              style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-outfit)' }}
            >
              {app.call_sign}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Day
            </span>
          </div>
          {app.crew.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No crew assigned</p>
          ) : (
            <div className="space-y-1">
              {app.crew.map(c => (
                <div key={c.id} className="flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{c.position}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: c.is_present ? 'var(--accent-green)' : 'var(--text-muted)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create WeatherWidget**

Create `src/components/dashboard/widgets/WeatherWidget.tsx`:
```tsx
'use client'

import { useWeather } from '@/lib/queries/use-weather'
import { Cloud, Droplets, Wind } from 'lucide-react'

export function WeatherWidget() {
  const { data: weather, isError } = useWeather('Perth,AU')

  if (isError || !weather) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Weather unavailable</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col justify-between h-full">
      <div className="flex items-center gap-3">
        <Cloud className="h-8 w-8" style={{ color: 'var(--accent-blue)' }} />
        <div>
          <div className="text-3xl font-bold" style={{ fontFamily: 'var(--font-outfit)' }}>
            {weather.current.temperature}°C
          </div>
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {weather.current.condition}
          </div>
        </div>
      </div>
      <div className="flex gap-4 mt-2">
        <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Wind className="h-3 w-3" />
          {weather.current.wind_speed} km/h {weather.current.wind_direction}
        </div>
        <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Droplets className="h-3 w-3" />
          {weather.current.rain_chance}% rain
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create FaultsWidget**

Create `src/components/dashboard/widgets/FaultsWidget.tsx`. Shows:
- Open fault count per appliance (join with appliances table to show call_sign)
- Colour-coded urgency badges (urgent=red, standard=amber, low=green)
- Most recent fault as one-line preview

Uses `useFaultRequests()` and `useAppliances()`.

- [ ] **Step 4: Create OrdersWidget**

Create `src/components/dashboard/widgets/OrdersWidget.tsx`. Shows:
- Count of open/pending orders
- 2-3 most recent orders with item name and status badge

Uses `useStationOrders()`.

- [ ] **Step 5: Create HandoverWidget**

Create `src/components/dashboard/widgets/HandoverWidget.tsx`. Shows:
- Checklist progress bar (X/Y complete)
- Preview of latest 1-2 free-text notes (truncated)
- Shift indicator

Uses `useHandoverChecklist()` and `useHandoverNotes()` with today's date.

- [ ] **Step 6: Create CalendarWidget**

Create `src/components/dashboard/widgets/CalendarWidget.tsx`. Shows:
- Today's date highlighted
- List of today's events + next 2-3 upcoming
- Current shift/platoon indicator
- Color-coded event type labels

Uses `useCalendarEvents()` and `useShiftRoster()`.

- [ ] **Step 7: Create WorksWidget**

Create `src/components/dashboard/widgets/WorksWidget.tsx`. Shows:
- Counts by status (New, In Progress, Completed) with status badges
- Most recent request as one-line preview

Uses `useWorksRequests()`.

- [ ] **Step 8: Wire up dashboard page**

Modify `src/app/page.tsx`:
```tsx
'use client'

import { DashboardGrid } from '@/components/dashboard/DashboardGrid'
import { WidgetCard } from '@/components/dashboard/WidgetCard'
import { CrewWidget } from '@/components/dashboard/widgets/CrewWidget'
import { FaultsWidget } from '@/components/dashboard/widgets/FaultsWidget'
import { OrdersWidget } from '@/components/dashboard/widgets/OrdersWidget'
import { HandoverWidget } from '@/components/dashboard/widgets/HandoverWidget'
import { CalendarWidget } from '@/components/dashboard/widgets/CalendarWidget'
import { WorksWidget } from '@/components/dashboard/widgets/WorksWidget'
import { WeatherWidget } from '@/components/dashboard/widgets/WeatherWidget'

export default function DashboardPage() {
  return (
    <div className="p-0">
      <DashboardGrid>
        <div key="crew" className="group relative">
          <WidgetCard title="Crew Position" href="/crew" animationDelay={0}>
            <CrewWidget />
          </WidgetCard>
        </div>
        <div key="weather" className="group relative">
          <WidgetCard title="Weather" href="/weather" animationDelay={50}>
            <WeatherWidget />
          </WidgetCard>
        </div>
        <div key="faults" className="group relative">
          <WidgetCard title="Appliance Faults" href="/faults" animationDelay={100}>
            <FaultsWidget />
          </WidgetCard>
        </div>
        <div key="orders" className="group relative">
          <WidgetCard title="Station Orders" href="/orders" animationDelay={150}>
            <OrdersWidget />
          </WidgetCard>
        </div>
        <div key="handover" className="group relative">
          <WidgetCard title="Handover Notes" href="/handover" animationDelay={200}>
            <HandoverWidget />
          </WidgetCard>
        </div>
        <div key="calendar" className="group relative">
          <WidgetCard title="Calendar" href="/calendar" animationDelay={250}>
            <CalendarWidget />
          </WidgetCard>
        </div>
        <div key="works" className="group relative">
          <WidgetCard title="Works Requests" href="/works" animationDelay={300}>
            <WorksWidget />
          </WidgetCard>
        </div>
      </DashboardGrid>
    </div>
  )
}
```

- [ ] **Step 9: Verify dev server renders dashboard**

```bash
npm run dev
```
Open `http://localhost:3000` — verify all 7 widgets render with seed data, dragging works, theme toggle works.

- [ ] **Step 10: Commit**

```bash
git add src/components/dashboard/widgets/ src/app/page.tsx
git commit -m "feat: add all 7 dashboard widgets with polling data"
```

---

### Task 9: Full Page Views

**Files:**
- Create: `src/components/full-page/BackToDashboard.tsx`, `src/components/full-page/CrewFullPage.tsx`, and remaining full-page components
- Create: `src/app/crew/page.tsx`, `src/app/faults/page.tsx`, `src/app/orders/page.tsx`, `src/app/handover/page.tsx`, `src/app/calendar/page.tsx`, `src/app/works/page.tsx`, `src/app/weather/page.tsx`

- [ ] **Step 1: Create BackToDashboard**

Create `src/components/full-page/BackToDashboard.tsx`:
```tsx
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackToDashboard() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 text-sm mb-4 hover:opacity-80 transition-opacity"
      style={{ color: 'var(--accent-red)' }}
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Dashboard
    </Link>
  )
}
```

- [ ] **Step 2: Create CrewFullPage with drag-and-drop and presence toggle**

Create `src/components/full-page/CrewFullPage.tsx`:

This is the most complex full page. It must include:
- All appliances displayed as columns/cards
- Crew members listed under each appliance with their position
- **Drag-and-drop** between positions/appliances: use HTML5 drag and drop or a library. Simplest approach: use `onDragStart`/`onDragOver`/`onDrop` native events to move a crew assignment from one position to another. On drop, call `useUpdateCrewAssignment` mutation to update the `call_sign` and/or `position`.
- **Presence toggle**: a clickable indicator (green dot / grey dot) next to each crew member. On click, call `useTogglePresence` mutation.
- Filter controls: by appliance, position, presence status
- Shift selector (Day / Night tabs)

The component should use:
- `useCrewAssignments(shift)` for assignments
- `useAppliances()` for appliance list
- `useCrewMembers()` for member details (name lookup by crew_member_id)
- `useTogglePresence()` mutation
- `useUpdateCrewAssignment()` mutation

Wire it up at `src/app/crew/page.tsx`:
```tsx
import { CrewFullPage } from '@/components/full-page/CrewFullPage'

export default function CrewPage() {
  return <CrewFullPage />
}
```

- [ ] **Step 3: Create FaultsFullPage**

Create `src/components/full-page/FaultsFullPage.tsx`. Full table of fault requests with:
- Columns: Appliance (call_sign via join), Description, Priority (badge), Status (badge), Date Reported
- Filter dropdowns: by appliance, priority, status
- Sort by date or priority (click column header)

Uses `useFaultRequests()` and `useAppliances()` (to resolve appliance_id → call_sign).

Wire up at `src/app/faults/page.tsx`.

- [ ] **Step 4: Create OrdersFullPage**

Create `src/components/full-page/OrdersFullPage.tsx`. Full order list with:
- Status pipeline visualization (Requested → Approved → Ordered → Delivered)
- Columns: item, quantity, status, requested by, dates
- Filter by status

Wire up at `src/app/orders/page.tsx`.

- [ ] **Step 5: Create HandoverFullPage**

Create `src/components/full-page/HandoverFullPage.tsx`. Shows:
- Full checklist with checkboxes (read-only on dashboard display)
- All notes with timestamps and author
- Date picker and shift type tabs (Day/Night)
- Historical view: navigate to past dates

Wire up at `src/app/handover/page.tsx`.

- [ ] **Step 6: Create CalendarFullPage**

Create `src/components/full-page/CalendarFullPage.tsx`. Shows:
- Monthly calendar grid (build manually with CSS grid — 7 columns for days)
- Events as coloured blocks on the calendar
- Shift roster overlay showing platoon per day
- Week/month toggle tabs
- Event type filtering checkboxes

Wire up at `src/app/calendar/page.tsx`.

- [ ] **Step 7: Create WorksFullPage**

Create `src/components/full-page/WorksFullPage.tsx`. Full list with:
- Columns: title, description (truncated), status (badge), priority (badge), date submitted
- Filter by status and priority

Wire up at `src/app/works/page.tsx`.

- [ ] **Step 8: Create WeatherFullPage**

Create `src/components/full-page/WeatherFullPage.tsx`. Shows:
- Current conditions (large card)
- 5-7 day forecast cards in a row
- Hourly breakdown for today (scrollable row or table)
- Detailed data: wind, humidity, UV

Wire up at `src/app/weather/page.tsx`.

- [ ] **Step 9: Verify all routes render**

```bash
npm run dev
```
Navigate to each route: `/crew`, `/faults`, `/orders`, `/handover`, `/calendar`, `/works`, `/weather`. Verify data loads from seed, back button works, filters work.

- [ ] **Step 10: Commit**

```bash
git add src/components/full-page/ src/app/crew/ src/app/faults/ src/app/orders/ src/app/handover/ src/app/calendar/ src/app/works/ src/app/weather/
git commit -m "feat: add full-page views for all 7 widgets with filtering and crew drag-and-drop"
```

---

### Task 10: Admin Panel Layout & CRUD Pages

**Files:**
- Create: `src/components/admin/AdminSidebar.tsx`, `src/components/admin/AdminDataTable.tsx`
- Create: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`
- Create: `src/components/admin/forms/CrewForm.tsx`, `ApplianceForm.tsx`, `FaultForm.tsx`, `OrderForm.tsx`, `HandoverForm.tsx`, `CalendarEventForm.tsx`, `ShiftRosterForm.tsx`, `WorksForm.tsx`
- Create: `src/app/admin/crew/page.tsx`, `faults/page.tsx`, `orders/page.tsx`, `handover/page.tsx`, `calendar/page.tsx`, `works/page.tsx`

- [ ] **Step 1: Create AdminSidebar**

Create `src/components/admin/AdminSidebar.tsx`:
```tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Users, AlertTriangle, ShoppingCart, ClipboardList, Calendar, Wrench, Home } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: Home },
  { href: '/admin/crew', label: 'Crew & Appliances', icon: Users },
  { href: '/admin/faults', label: 'Fault Requests', icon: AlertTriangle },
  { href: '/admin/orders', label: 'Station Orders', icon: ShoppingCart },
  { href: '/admin/handover', label: 'Handover', icon: ClipboardList },
  { href: '/admin/calendar', label: 'Calendar & Roster', icon: Calendar },
  { href: '/admin/works', label: 'Works Requests', icon: Wrench },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 min-h-screen border-r p-4" style={{ borderColor: 'var(--border-card)', background: 'var(--bg-surface)' }}>
      <h2 className="text-lg font-bold mb-6" style={{ fontFamily: 'var(--font-outfit)', color: 'var(--accent-red)' }}>
        Admin Panel
      </h2>
      <nav className="space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive ? 'font-medium' : ''
              }`}
              style={{
                background: isActive ? 'var(--accent-red-soft)' : 'transparent',
                color: isActive ? 'var(--accent-red)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="mt-8 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <Link href="/" className="text-xs hover:opacity-80" style={{ color: 'var(--text-muted)' }}>
          ← Back to Dashboard
        </Link>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Create admin layout**

Create `src/app/admin/layout.tsx`:
```tsx
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 p-8">
        {children}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create admin overview page**

Create `src/app/admin/page.tsx` — simple overview page with links/counts for each data section. Shows total crew members, open faults, pending orders, etc. as summary cards.

- [ ] **Step 4: Create AdminDataTable**

Create `src/components/admin/AdminDataTable.tsx` — a reusable table component used by all admin CRUD pages. Props:
- `columns: { key, label, render? }[]`
- `data: T[]`
- `onEdit?: (item: T) => void`
- `onDelete?: (id: string) => void`

Renders a shadcn Table with edit/delete action buttons per row.

- [ ] **Step 5: Create CrewForm and Crew admin page**

Create `src/components/admin/forms/CrewForm.tsx` — a dialog/form for creating/editing crew members. Fields: id_number, name, rank, qualifications (multi-input), al_group, platoon_sub, platoon_temp, position_type. Uses shadcn Dialog, Input, Label, Select.

Create `src/components/admin/forms/ApplianceForm.tsx` — simple form for adding appliances (call_sign only).

Create `src/app/admin/crew/page.tsx` — uses AdminDataTable to list crew members with edit/delete, plus a section for managing appliances. Add buttons open the form dialogs.

- [ ] **Step 6: Create remaining admin forms and pages**

Create each admin form component and page following the same pattern:

- `src/components/admin/forms/FaultForm.tsx` + `src/app/admin/faults/page.tsx`
  - Fields: appliance_id (select from appliances), description, priority (select), status (select)

- `src/components/admin/forms/OrderForm.tsx` + `src/app/admin/orders/page.tsx`
  - Fields: item, quantity, status (select), requested_by

- `src/components/admin/forms/HandoverForm.tsx` + `src/app/admin/handover/page.tsx`
  - Checklist template editor: add/remove/reorder checklist items
  - Note management: view/delete notes

- `src/components/admin/forms/CalendarEventForm.tsx` + `src/components/admin/forms/ShiftRosterForm.tsx` + `src/app/admin/calendar/page.tsx`
  - Event form: title, type (select), start/end datetime, description
  - Roster form: date, shift_type, platoon, crew_members (multi-select)

- `src/components/admin/forms/WorksForm.tsx` + `src/app/admin/works/page.tsx`
  - Fields: title, description, status (select), priority (select)

All forms use the corresponding mutation hooks from Task 6.

- [ ] **Step 7: Verify all admin routes**

```bash
npm run dev
```
Navigate to `/admin` and each sub-route. Verify CRUD operations work: create, edit, delete. Confirm changes appear on the dashboard.

- [ ] **Step 8: Commit**

```bash
git add src/components/admin/ src/app/admin/
git commit -m "feat: add admin panel with sidebar navigation and CRUD for all entities"
```

---

### Task 11: Weather API Integration

**Files:**
- Modify: `src/lib/data/local-provider.ts` (update getWeather to call Open-Meteo)
- Create: `src/lib/weather.ts`

- [ ] **Step 1: Create weather API utility**

Create `src/lib/weather.ts`:
```typescript
import type { WeatherData } from '@/lib/data/types'

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast'

// Perth, Australia coordinates
const DEFAULT_LAT = -31.9505
const DEFAULT_LON = 115.8605

export async function fetchWeather(): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: DEFAULT_LAT.toString(),
    longitude: DEFAULT_LON.toString(),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max',
    forecast_days: '7',
    timezone: 'Australia/Perth',
  })

  const res = await fetch(`${OPEN_METEO_BASE}?${params}`)
  if (!res.ok) throw new Error('Weather API request failed')

  const data = await res.json()
  return mapOpenMeteoResponse(data)
}

function weatherCodeToCondition(code: number): { condition: string; icon: string } {
  // WMO Weather interpretation codes
  if (code === 0) return { condition: 'Clear', icon: 'sun' }
  if (code <= 3) return { condition: 'Partly Cloudy', icon: 'cloud-sun' }
  if (code <= 48) return { condition: 'Foggy', icon: 'cloud-fog' }
  if (code <= 57) return { condition: 'Drizzle', icon: 'cloud-drizzle' }
  if (code <= 67) return { condition: 'Rain', icon: 'cloud-rain' }
  if (code <= 77) return { condition: 'Snow', icon: 'snowflake' }
  if (code <= 82) return { condition: 'Showers', icon: 'cloud-rain' }
  if (code <= 86) return { condition: 'Snow Showers', icon: 'snowflake' }
  if (code <= 99) return { condition: 'Thunderstorm', icon: 'cloud-lightning' }
  return { condition: 'Unknown', icon: 'cloud' }
}

function windDegreesToDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(degrees / 45) % 8]
}

function mapOpenMeteoResponse(data: any): WeatherData {
  const { condition, icon } = weatherCodeToCondition(data.current.weather_code)
  return {
    current: {
      temperature: Math.round(data.current.temperature_2m),
      condition,
      icon,
      wind_speed: Math.round(data.current.wind_speed_10m),
      wind_direction: windDegreesToDirection(data.current.wind_direction_10m),
      humidity: data.current.relative_humidity_2m,
      rain_chance: data.hourly?.precipitation_probability?.[0] ?? 0,
    },
    hourly: data.hourly.time.slice(0, 24).map((time: string, i: number) => ({
      time,
      temperature: Math.round(data.hourly.temperature_2m[i]),
      condition: weatherCodeToCondition(data.hourly.weather_code[i]).condition,
      rain_chance: data.hourly.precipitation_probability[i],
    })),
    daily: data.daily.time.map((date: string, i: number) => {
      const { condition: dCondition, icon: dIcon } = weatherCodeToCondition(data.daily.weather_code[i])
      return {
        date,
        high: Math.round(data.daily.temperature_2m_max[i]),
        low: Math.round(data.daily.temperature_2m_min[i]),
        condition: dCondition,
        icon: dIcon,
        rain_chance: data.daily.precipitation_probability_max[i],
        wind_speed: Math.round(data.daily.wind_speed_10m_max[i]),
        humidity: 0, // Not available in daily
        uv_index: data.daily.uv_index_max[i],
      }
    }),
  }
}
```

- [ ] **Step 2: Update weather query hook to use real API**

Modify `src/lib/queries/use-weather.ts` to call `fetchWeather()` from `src/lib/weather.ts` instead of going through the data provider (weather is always external, not stored). Keep `refetchInterval: 300_000`.

- [ ] **Step 3: Verify weather loads on dashboard**

```bash
npm run dev
```
Check the Weather widget shows live data from Open-Meteo.

- [ ] **Step 4: Commit**

```bash
git add src/lib/weather.ts src/lib/queries/use-weather.ts
git commit -m "feat: integrate Open-Meteo weather API for live weather data"
```

---

### Task 12: Animations & Polish

**Files:**
- Modify: various components for Framer Motion animations

- [ ] **Step 1: Add page transition wrapper**

Create `src/components/PageTransition.tsx`:
```tsx
'use client'

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}
```

Wrap the content of each full-page component in `<PageTransition>`.

- [ ] **Step 2: Add hover micro-interactions to WidgetCard**

Update `src/components/dashboard/WidgetCard.tsx`: wrap with `motion.div` for subtle scale on hover (`whileHover={{ scale: 1.01 }}`). Add the expand arrow that fades in on hover.

- [ ] **Step 3: Verify animations work**

```bash
npm run dev
```
Check: page transitions fade in, cards have hover effects, staggered load animation plays on dashboard, theme toggle is smooth.

- [ ] **Step 4: Commit**

```bash
git add src/components/
git commit -m "feat: add page transitions, hover effects, and staggered widget animations"
```

---

### Task 13: Supabase Provider Stub

**Files:**
- Create: `src/lib/data/supabase-provider.ts`
- Modify: `src/lib/data/index.ts`

- [ ] **Step 1: Create Supabase client setup**

Create `src/lib/data/supabase-client.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)
```

- [ ] **Step 2: Create Supabase provider skeleton**

Create `src/lib/data/supabase-provider.ts` implementing `DataProvider`. Each method queries the corresponding Supabase table. Example pattern:

```typescript
import { supabase } from './supabase-client'
import type { DataProvider } from './provider'
import type { CrewMember, Shift, CrewAssignment, FaultFilters, FaultRequest /* ... */ } from './types'
import { fetchWeather } from '@/lib/weather'

export class SupabaseProvider implements DataProvider {
  async getCrewMembers(): Promise<CrewMember[]> {
    const { data, error } = await supabase.from('crew_members').select('*').order('name')
    if (error) throw error
    return data
  }

  async createCrewMember(input: Omit<CrewMember, 'id' | 'created_at'>): Promise<CrewMember> {
    const { data, error } = await supabase.from('crew_members').insert(input).select().single()
    if (error) throw error
    return data
  }

  // ... implement all other methods following same pattern:
  // SELECT with optional filters, INSERT, UPDATE by id, DELETE by id
  // getWeather delegates to fetchWeather()
}
```

Implement all methods. Each method is a straightforward Supabase query mapping to the table/column structure defined in the spec.

- [ ] **Step 3: Update provider factory**

Modify `src/lib/data/index.ts` to import and instantiate `SupabaseProvider` when `NEXT_PUBLIC_DATA_SOURCE=supabase`.

- [ ] **Step 4: Add production env template**

Create `.env.production.example`:
```
NEXT_PUBLIC_DATA_SOURCE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

- [ ] **Step 5: Verify build still works with local provider**

```bash
npm run build
```
Expected: Build succeeds (Supabase provider compiled but not instantiated in local mode).

- [ ] **Step 6: Commit**

```bash
git add src/lib/data/supabase-client.ts src/lib/data/supabase-provider.ts src/lib/data/index.ts .env.production.example
git commit -m "feat: add Supabase provider for production deployment"
```

---

### Task 14: Final Verification & Deployment Prep

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```
Expected: All tests PASS.

- [ ] **Step 2: Run production build**

```bash
npm run build
```
Expected: Build succeeds with no errors or warnings.

- [ ] **Step 3: Run lint**

```bash
npm run lint
```
Fix any lint errors.

- [ ] **Step 4: Add .gitignore entries**

Ensure `.gitignore` includes:
```
.superpowers/
.env.local
.env.production
```

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: final verification, lint fixes, and deployment prep"
```

- [ ] **Step 6: Verify local dev experience end-to-end**

```bash
npm run dev
```
Full walkthrough:
1. Dashboard loads with all 7 widgets showing seed data
2. Drag widgets to rearrange — layout persists on refresh
3. Click each widget to navigate to full page
4. On crew full page: drag crew between positions, toggle presence
5. Navigate to `/admin` — verify all CRUD operations
6. Toggle theme light ↔ dark
7. Weather widget shows live data
