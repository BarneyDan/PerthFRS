# Perth FRS — Fire Station Dashboard

## Overview

A wall-mounted fire station dashboard displayed on a 16:9 widescreen TV. Built with Next.js (App Router), deployed on Vercel, backed by Supabase in production and localStorage in development. Two interfaces: a **display dashboard** for the station screen and a **separate admin panel** for data entry.

The dashboard has mouse/keyboard access. Data updates via polling. No authentication required.

---

## Aesthetic Direction

**Tone: Refined Industrial** — a modern fire station control surface. Clean, precise, and authoritative without being cold. Every element serves a purpose, but the craft is visible in the details.

### Design Language

- **Glass morphism cards** — widgets float above a subtle gradient background using `backdrop-filter: blur()` with soft semi-transparent borders. Cards feel layered and dimensional, not flat.
- **Bento grid layout** — asymmetric, draggable widget grid inspired by modern dashboard design. Widgets snap to grid positions with smooth spring animations on drag/drop.
- **Depth through shadow layers** — three-tier shadow system: ambient (large, soft), direct (medium, directional), and contact (small, tight). Cards lift on hover with shadow escalation.
- **Generous negative space** — widgets breathe. Content never feels cramped. Padding scales with widget size.
- **Subtle noise texture** — a fine grain overlay on the background adds tactile warmth, preventing the sterile flat-screen look.

### Typography

- **Headings / Widget Titles**: **Outfit** (variable weight, geometric sans) — bold, modern, excellent legibility at distance. Used at 600–800 weight for hierarchy.
- **Body / Data**: **DM Sans** — clean geometric body font, highly readable at small sizes. Pairs naturally with Outfit without competing.
- **Mono / Codes**: **JetBrains Mono** — for any ID numbers, timestamps, or technical data.
- Fluid typography using `clamp()` — scales between comfortable reading sizes and large-display sizes based on viewport.

### Color System

#### Light Theme (Primary)

```
--bg-base:          #F2F0ED       /* warm off-white, avoids sterile pure white */
--bg-surface:       rgba(255, 255, 255, 0.72)  /* glass card fill */
--bg-surface-hover: rgba(255, 255, 255, 0.88)
--border-subtle:    rgba(0, 0, 0, 0.06)
--border-card:      rgba(0, 0, 0, 0.08)

--text-primary:     #1A1A1A
--text-secondary:   #6B6B6B
--text-muted:       #9E9E9E

--accent-red:       #C8352E       /* fire service red — headers, branding, key actions */
--accent-red-soft:  rgba(200, 53, 46, 0.08)
--accent-blue:      #2563EB       /* informational, links */
--accent-green:     #16A34A       /* positive status, present, available */
--accent-amber:     #D97706       /* warnings, pending */
--accent-red-alert: #DC2626       /* urgent/critical status */

--shadow-ambient:   0 8px 32px rgba(0, 0, 0, 0.04)
--shadow-direct:    0 2px 8px rgba(0, 0, 0, 0.06)
--shadow-contact:   0 1px 2px rgba(0, 0, 0, 0.08)
--shadow-lifted:    0 12px 40px rgba(0, 0, 0, 0.08)

--radius-card:      16px
--radius-inner:     10px
--radius-badge:     8px
```

#### Dark Theme (Navy Toggle)

```
--bg-base:          #0B1623       /* deep navy */
--bg-surface:       rgba(22, 42, 62, 0.72)
--bg-surface-hover: rgba(22, 42, 62, 0.88)
--border-subtle:    rgba(255, 255, 255, 0.06)
--border-card:      rgba(100, 181, 246, 0.12)

--text-primary:     #F0F0F0
--text-secondary:   #94A3B8
--text-muted:       #64748B

--accent-red:       #EF5350
--accent-blue:      #64B5F6
--accent-green:     #66BB6A
--accent-amber:     #FFB74D
--accent-red-alert: #F44336

/* shadows shift to glow effects in dark mode */
--shadow-ambient:   0 8px 32px rgba(0, 0, 0, 0.3)
--shadow-direct:    0 2px 8px rgba(0, 0, 0, 0.4)
--shadow-lifted:    0 12px 40px rgba(0, 0, 0, 0.4), 0 0 1px rgba(100, 181, 246, 0.2)
```

### Motion & Interaction

- **Page transitions**: smooth crossfade (200ms) between dashboard and full-page views using Next.js layout transitions.
- **Widget drag**: spring-physics animation via `react-grid-layout` — widgets slide and settle naturally.
- **Hover states**: cards lift slightly (`translateY(-2px)`) with shadow escalation. Subtle scale on clickable elements (`scale(1.01)`).
- **Data refresh**: new data fades in rather than snapping — a 300ms opacity transition prevents jarring updates on the wall display.
- **Staggered load**: widgets animate in with a sequential delay (50ms apart) on initial page load using CSS `animation-delay`.
- **Theme toggle**: smooth 400ms transition on all color properties when switching light/dark.

### Visual Details

- **Header bar**: fixed top bar with station name (left), current date/time (center), and theme toggle (right). Thin accent-red bottom border.
- **Background**: warm off-white base with a subtle radial gradient (slightly darker at edges) and fine noise texture overlay at 3% opacity.
- **Status badges**: pill-shaped with semantic color fill at 10% opacity + colored text. E.g., a green pill for "Present", amber for "Pending", red for "Urgent".
- **Widget headers**: accent-red left border (3px) on each card title for visual anchoring. Widget title in Outfit 600.
- **Click-to-expand indicator**: subtle arrow icon in top-right of each widget card, appears on hover with fade-in.

---

## Dashboard Layout

**Priority Layout (B)** using `react-grid-layout` for a draggable, rearrangeable bento grid.

### Default Arrangement

```
┌─────────────────────────┬────────────┬────────────┐
│                         │  WEATHER   │   FAULT    │
│    CREW POSITION        │            │  REQUESTS  │
│    (hero widget)        ├────────────┼────────────┤
│                         │  STATION   │  HANDOVER  │
│                         │  ORDERS    │   NOTES    │
├────────────┬────────────┼────────────┴────────────┤
│  CALENDAR  │   WORKS    │                         │
│            │  REQUESTS  │       (empty / flex)     │
└────────────┴────────────┴─────────────────────────┘
```

- Crew Position occupies ~50% width, 2 rows tall (hero position)
- Other widgets fill the remaining space
- Users can drag widgets to rearrange — layout persists in localStorage (per-browser; layout is display-side preference, not shared data)
- Grid snaps to a 12-column system for consistent alignment
- Minimum widget sizes enforced to prevent illegible cards

---

## Widgets — Summary vs Full Page

### 1. Crew Position

**Dashboard widget:**
- Grid of appliance cards (one per appliance, identified by `call_sign`)
- Each card shows assigned positions: OIC, Driver, BA Wearers, etc.
- Green dot for present crew, grey dot for absent
- Shift indicator (Day / Night)

**Full page (`/crew`):**
- All appliances with full crew detail
- **Drag-and-drop** crew members between positions and appliances
- **Presence toggle** — click to mark each person present/absent
- View previous and upcoming shift assignments
- Filter by appliance, position, or presence status

### 2. Appliance Fault Requests

**Dashboard widget:**
- Count of open faults per appliance, grouped by `call_sign`
- Colour-coded urgency badges: red (urgent), amber (standard), green (resolved)
- Shows most recent fault as a one-line preview

**Full page (`/faults`):**
- Full list of all fault requests
- Columns: appliance (by `appliance_id` + `call_sign`), description, priority, status, date reported
- Filter by appliance, priority, status
- Sort by date or priority

### 3. Station Orders

**Dashboard widget:**
- Count of open/pending orders
- 2-3 most recent orders with item name and status badge

**Full page (`/orders`):**
- Complete order list
- Status pipeline: Requested → Approved → Ordered → Delivered
- Columns: item, quantity, status, requested by, date requested, date updated
- Filter by status

### 4. Handover Notes

**Dashboard widget:**
- Checklist progress bar (e.g., "4/6 complete")
- Preview of latest 1-2 free-text notes (truncated)
- Shift indicator (which shift's handover)

**Full page (`/handover`):**
- Full structured checklist with tick/untick status per item
- All free-text notes with timestamps and author
- Filter by shift date and shift type (Day/Night)
- Historical view of past handovers

### 5. Calendar

**Dashboard widget:**
- Today's date highlighted
- List of today's events and next 2-3 upcoming items
- Current shift indicator with platoon
- Colour-coded event types (training, drills, inspections, meetings)

**Full page (`/calendar`):**
- Monthly calendar grid view
- Events rendered as coloured blocks
- Shift roster overlay showing platoon coverage
- Week/month view toggle
- Event type filtering

### 6. Station Works Requests

**Dashboard widget:**
- Count of open requests by status (New, In Progress, Completed)
- Most recent request as a one-line preview

**Full page (`/works`):**
- Full list with description, status, priority, date submitted
- Status badges: New (blue), In Progress (amber), Completed (green)
- Filter by status and priority

### 7. Weather

**Dashboard widget:**
- Current temperature (large), conditions icon
- Wind speed/direction, rain chance
- Auto-fetched from a public weather API (e.g., Open-Meteo or BOM)

**Full page (`/weather`):**
- Extended 5-7 day forecast
- Hourly breakdown for today
- Detailed wind, humidity, UV data
- Location set in admin config

---

## Data Architecture

### Data Provider Pattern

```typescript
interface DataProvider {
  // Crew
  getCrewMembers(): Promise<CrewMember[]>
  getCrewAssignments(shift: Shift): Promise<CrewAssignment[]>
  updateCrewAssignment(id: string, data: Partial<CrewAssignment>): Promise<void>
  togglePresence(crewMemberId: string, isPresent: boolean): Promise<void>

  // Fault Requests
  getFaultRequests(filters?: FaultFilters): Promise<FaultRequest[]>

  // Orders
  getStationOrders(filters?: OrderFilters): Promise<StationOrder[]>

  // Handover
  getHandoverChecklist(shiftDate: string, shiftType: string): Promise<HandoverChecklist>
  getHandoverNotes(shiftDate: string): Promise<HandoverNote[]>

  // Calendar
  getCalendarEvents(range: DateRange): Promise<CalendarEvent[]>
  getShiftRoster(range: DateRange): Promise<ShiftRoster[]>

  // Works
  getWorksRequests(filters?: WorksFilters): Promise<WorksRequest[]>

  // Weather
  getWeather(location: string): Promise<WeatherData>
}
```

Two implementations:
- `LocalStorageProvider` — reads/writes localStorage, seeded with realistic sample data on first load
- `SupabaseProvider` — queries Supabase tables via the JS client

Switched via `NEXT_PUBLIC_DATA_SOURCE` env variable (`local` | `supabase`).

### Database Schema (Supabase — Production)

```sql
-- Core entities
CREATE TABLE crew_members (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_number     TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  rank          TEXT NOT NULL,
  qualifications TEXT[],
  al_group      TEXT,
  platoon_sub   TEXT,
  platoon_temp  TEXT,
  position_type TEXT,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE appliances (
  appliance_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_sign     TEXT NOT NULL UNIQUE
);

CREATE TABLE crew_assignments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crew_member_id UUID REFERENCES crew_members(id),
  call_sign     TEXT REFERENCES appliances(call_sign),
  position      TEXT NOT NULL,
  shift         TEXT NOT NULL,       -- 'day' | 'night'
  is_present    BOOLEAN DEFAULT true,
  assigned_at   TIMESTAMPTZ DEFAULT now()
);

-- Fault tracking
CREATE TABLE fault_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appliance_id  UUID REFERENCES appliances(appliance_id),
  description   TEXT NOT NULL,
  priority      TEXT NOT NULL,       -- 'urgent' | 'standard' | 'low'
  status        TEXT NOT NULL,       -- 'open' | 'in_progress' | 'resolved'
  reported_at   TIMESTAMPTZ DEFAULT now()
);

-- Procurement
CREATE TABLE station_orders (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item          TEXT NOT NULL,
  quantity      INTEGER NOT NULL,
  status        TEXT NOT NULL,       -- 'requested' | 'approved' | 'ordered' | 'delivered'
  requested_by  TEXT NOT NULL,
  requested_at  TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

-- Handover
CREATE TABLE handover_checklists (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_date    DATE NOT NULL,
  shift_type    TEXT NOT NULL,       -- 'day' | 'night'
  items         JSONB NOT NULL,      -- [{label, checked}]
  updated_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(shift_date, shift_type)
);

CREATE TABLE handover_notes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_date    DATE NOT NULL,
  shift_type    TEXT NOT NULL,       -- 'day' | 'night'
  author        TEXT NOT NULL,
  content       TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Calendar & Roster
CREATE TABLE calendar_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL,
  type          TEXT NOT NULL,       -- 'training' | 'drill' | 'inspection' | 'meeting' | 'other'
  start_time    TIMESTAMPTZ NOT NULL,
  end_time      TIMESTAMPTZ,
  description   TEXT
);

CREATE TABLE shift_roster (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date          DATE NOT NULL,
  shift_type    TEXT NOT NULL,
  platoon       TEXT NOT NULL,
  crew_members  UUID[],              -- references crew_members(id)
  UNIQUE(date, shift_type)
);

-- Facility maintenance
CREATE TABLE works_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  status        TEXT NOT NULL,       -- 'new' | 'in_progress' | 'completed'
  priority      TEXT NOT NULL,       -- 'low' | 'medium' | 'high'
  submitted_at  TIMESTAMPTZ DEFAULT now()
);
```

### Polling Configuration

| Widget | Interval | Rationale |
|--------|----------|-----------|
| Crew Position | 15s | Time-sensitive crew changes |
| Fault Requests | 30s | Moderate urgency |
| Station Orders | 60s | Low urgency |
| Handover Notes | 30s | Active during shift change |
| Calendar | 60s | Rarely changes intra-day |
| Works Requests | 60s | Low urgency |
| Weather | 300s | External API, slow-changing |

Implemented via TanStack Query `refetchInterval` per query.

---

## Routing

```
/                    → Dashboard (widget grid)
/crew                → Crew Position full page
/faults              → Appliance Fault Requests full page
/orders              → Station Orders full page
/handover            → Handover Notes full page
/calendar            → Calendar full page
/works               → Works Requests full page
/weather             → Weather full page
/admin               → Admin panel home
/admin/crew          → Manage crew members & positions
/admin/faults        → Manage fault requests
/admin/orders        → Manage station orders
/admin/handover      → Manage handover checklists & templates
/admin/calendar      → Manage events & shift roster
/admin/works         → Manage works requests
```

Dashboard and full-page views share a layout with the header bar and a "Back to Dashboard" button on full pages. Admin uses a separate layout with a sidebar navigation.

---

## Technology Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 15 (App Router) | First-class Vercel deployment, file-based routing |
| UI Components | shadcn/ui + Tailwind CSS 4 | Customizable, accessible, no lock-in |
| Data Fetching | TanStack Query v5 | Built-in polling, caching, background refetch |
| Drag & Drop Grid | react-grid-layout | Battle-tested draggable dashboard grids |
| Animations | Framer Motion | Spring physics for drag, page transitions |
| Theme | next-themes | Light/dark toggle with system preference support |
| Icons | Lucide React | Clean, consistent icon set |
| Weather API | Open-Meteo | Free, no API key required |
| Database (prod) | Supabase (Postgres + JS client) | Managed, real-time capable |
| Database (dev) | localStorage | Zero setup, seeded sample data |
| Hosting | Vercel | Automatic from Next.js |
| Fonts | Google Fonts: Outfit + DM Sans + JetBrains Mono | Loaded via `next/font` |

---

## Admin Panel

A separate interface at `/admin` for station staff to manage data on their own devices.

- **Sidebar navigation** with links to each data section
- **CRUD forms** for all entities (crew members, appliances, fault requests, orders, handover templates, events, works requests)
- **Crew management**: add/remove crew members, edit details (id_number, rank, qualifications, al_group, platoon_sub, platoon_temp, position_type)
- **Appliance management**: add/remove appliances by call_sign
- **Handover template management**: define the default checklist items for each shift
- Uses the same data provider layer as the dashboard
- Clean, functional design — prioritises usability over visual impact (this is a tool, not a display)

---

## Project Structure

```
perth-frs/
├── public/
│   └── noise.svg                    # background texture
├── src/
│   ├── app/
│   │   ├── layout.tsx               # root layout (fonts, providers, theme)
│   │   ├── page.tsx                 # dashboard home
│   │   ├── crew/page.tsx
│   │   ├── faults/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── handover/page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── works/page.tsx
│   │   ├── weather/page.tsx
│   │   └── admin/
│   │       ├── layout.tsx           # admin sidebar layout
│   │       ├── page.tsx             # admin home
│   │       ├── crew/page.tsx
│   │       ├── faults/page.tsx
│   │       ├── orders/page.tsx
│   │       ├── handover/page.tsx
│   │       ├── calendar/page.tsx
│   │       └── works/page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── DashboardGrid.tsx    # react-grid-layout wrapper
│   │   │   ├── WidgetCard.tsx       # glass card container
│   │   │   └── widgets/
│   │   │       ├── CrewWidget.tsx
│   │   │       ├── FaultsWidget.tsx
│   │   │       ├── OrdersWidget.tsx
│   │   │       ├── HandoverWidget.tsx
│   │   │       ├── CalendarWidget.tsx
│   │   │       ├── WorksWidget.tsx
│   │   │       └── WeatherWidget.tsx
│   │   ├── full-page/
│   │   │   ├── CrewFullPage.tsx
│   │   │   ├── FaultsFullPage.tsx
│   │   │   └── ... (one per widget)
│   │   ├── admin/
│   │   │   ├── AdminSidebar.tsx
│   │   │   └── forms/
│   │   │       ├── CrewForm.tsx
│   │   │       └── ... (one per entity)
│   │   ├── ui/                      # shadcn/ui components
│   │   ├── Header.tsx
│   │   └── ThemeToggle.tsx
│   ├── lib/
│   │   ├── data/
│   │   │   ├── provider.ts          # DataProvider interface
│   │   │   ├── local-provider.ts    # localStorage implementation
│   │   │   ├── supabase-provider.ts # Supabase implementation
│   │   │   ├── seed-data.ts         # sample data for dev
│   │   │   └── index.ts             # factory — returns provider based on env
│   │   ├── queries/
│   │   │   ├── use-crew.ts          # TanStack Query hooks per domain
│   │   │   ├── use-faults.ts
│   │   │   └── ... (one per domain)
│   │   ├── types.ts                 # TypeScript interfaces for all entities
│   │   └── utils.ts
│   └── styles/
│       └── globals.css              # CSS variables, theme definitions, base styles
├── .env.local                       # NEXT_PUBLIC_DATA_SOURCE=local
├── .env.production                  # NEXT_PUBLIC_DATA_SOURCE=supabase + keys
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Error Handling

- **Network failures**: TanStack Query retry (3 attempts with exponential backoff). Widget shows a subtle "offline" badge rather than crashing.
- **Weather API down**: widget shows "Weather unavailable" with last known data and timestamp.
- **Empty states**: each widget handles zero-data gracefully with a contextual message (e.g., "No open fault requests" rather than a blank card).

---

## Out of Scope (for v1)

- User authentication / role-based access
- Real-time subscriptions (Supabase Realtime) — polling is sufficient for now
- Push notifications
- Mobile-responsive layout (this is a fixed TV display)
- Print support
- Offline/PWA mode
- Photo uploads for works requests
