import type { DataProvider } from './provider'
import type {
  CrewMember, Appliance, CrewAssignment, FaultRequest,
  StationOrder, HandoverChecklist, HandoverNote, CalendarEvent,
  ShiftRoster, WorksRequest, WeatherData,
  Shift, FaultFilters, OrderFilters, WorksFilters, DateRange
} from './types'
import { seedData } from './seed-data'

// ---------------------------------------------------------------------------
// Storage key constants
// ---------------------------------------------------------------------------
const KEYS = {
  CREW_MEMBERS: 'pfrs_crew_members',
  APPLIANCES: 'pfrs_appliances',
  CREW_ASSIGNMENTS: 'pfrs_crew_assignments',
  FAULT_REQUESTS: 'pfrs_fault_requests',
  STATION_ORDERS: 'pfrs_station_orders',
  HANDOVER_CHECKLISTS: 'pfrs_handover_checklists',
  HANDOVER_NOTES: 'pfrs_handover_notes',
  CALENDAR_EVENTS: 'pfrs_calendar_events',
  SHIFT_ROSTER: 'pfrs_shift_roster',
  WORKS_REQUESTS: 'pfrs_works_requests',
  SEEDED: 'pfrs_seeded',
} as const

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

function write<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback for environments without crypto.randomUUID
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

function now(): string {
  return new Date().toISOString()
}

// ---------------------------------------------------------------------------
// LocalStorageProvider
// ---------------------------------------------------------------------------
export class LocalStorageProvider implements DataProvider {

  // -------------------------------------------------------------------------
  // Seeding
  // -------------------------------------------------------------------------
  private ensureSeeded(): void {
    if (localStorage.getItem(KEYS.SEEDED)) return

    write(KEYS.CREW_MEMBERS, seedData.crewMembers)
    write(KEYS.APPLIANCES, seedData.appliances)
    write(KEYS.CREW_ASSIGNMENTS, seedData.crewAssignments)
    write(KEYS.FAULT_REQUESTS, seedData.faultRequests)
    write(KEYS.STATION_ORDERS, seedData.stationOrders)
    write(KEYS.HANDOVER_CHECKLISTS, [seedData.handoverChecklist])
    write(KEYS.HANDOVER_NOTES, seedData.handoverNotes)
    write(KEYS.CALENDAR_EVENTS, seedData.calendarEvents)
    write(KEYS.SHIFT_ROSTER, seedData.shiftRoster)
    write(KEYS.WORKS_REQUESTS, seedData.worksRequests)
    localStorage.setItem(KEYS.SEEDED, '1')
  }

  // -------------------------------------------------------------------------
  // Crew Members
  // -------------------------------------------------------------------------
  async getCrewMembers(): Promise<CrewMember[]> {
    this.ensureSeeded()
    return read<CrewMember>(KEYS.CREW_MEMBERS)
  }

  async createCrewMember(data: Omit<CrewMember, 'id' | 'created_at'>): Promise<CrewMember> {
    this.ensureSeeded()
    const newMember: CrewMember = { ...data, id: generateId(), created_at: now() }
    const members = read<CrewMember>(KEYS.CREW_MEMBERS)
    write(KEYS.CREW_MEMBERS, [...members, newMember])
    return newMember
  }

  async updateCrewMember(id: string, data: Partial<CrewMember>): Promise<void> {
    this.ensureSeeded()
    const members = read<CrewMember>(KEYS.CREW_MEMBERS)
    write(KEYS.CREW_MEMBERS, members.map((m) => (m.id === id ? { ...m, ...data } : m)))
  }

  async deleteCrewMember(id: string): Promise<void> {
    this.ensureSeeded()
    const members = read<CrewMember>(KEYS.CREW_MEMBERS)
    write(KEYS.CREW_MEMBERS, members.filter((m) => m.id !== id))
  }

  // -------------------------------------------------------------------------
  // Appliances
  // -------------------------------------------------------------------------
  async getAppliances(): Promise<Appliance[]> {
    this.ensureSeeded()
    return read<Appliance>(KEYS.APPLIANCES)
  }

  async createAppliance(data: Omit<Appliance, 'appliance_id'>): Promise<Appliance> {
    this.ensureSeeded()
    const newAppliance: Appliance = { ...data, appliance_id: generateId() }
    const appliances = read<Appliance>(KEYS.APPLIANCES)
    write(KEYS.APPLIANCES, [...appliances, newAppliance])
    return newAppliance
  }

  async deleteAppliance(appliance_id: string): Promise<void> {
    this.ensureSeeded()
    const appliances = read<Appliance>(KEYS.APPLIANCES)
    write(KEYS.APPLIANCES, appliances.filter((a) => a.appliance_id !== appliance_id))
  }

  // -------------------------------------------------------------------------
  // Crew Assignments
  // -------------------------------------------------------------------------
  async getCrewAssignments(shift: Shift): Promise<CrewAssignment[]> {
    this.ensureSeeded()
    const assignments = read<CrewAssignment>(KEYS.CREW_ASSIGNMENTS)
    return assignments.filter((a) => a.shift === shift)
  }

  async updateCrewAssignment(id: string, data: Partial<CrewAssignment>): Promise<void> {
    this.ensureSeeded()
    const assignments = read<CrewAssignment>(KEYS.CREW_ASSIGNMENTS)
    write(KEYS.CREW_ASSIGNMENTS, assignments.map((a) => (a.id === id ? { ...a, ...data } : a)))
  }

  async createCrewAssignment(data: Omit<CrewAssignment, 'id' | 'assigned_at'>): Promise<CrewAssignment> {
    this.ensureSeeded()
    const newAssignment: CrewAssignment = { ...data, id: generateId(), assigned_at: now() }
    const assignments = read<CrewAssignment>(KEYS.CREW_ASSIGNMENTS)
    write(KEYS.CREW_ASSIGNMENTS, [...assignments, newAssignment])
    return newAssignment
  }

  async deleteCrewAssignment(id: string): Promise<void> {
    this.ensureSeeded()
    const assignments = read<CrewAssignment>(KEYS.CREW_ASSIGNMENTS)
    write(KEYS.CREW_ASSIGNMENTS, assignments.filter((a) => a.id !== id))
  }

  async togglePresence(assignmentId: string, isPresent: boolean): Promise<void> {
    this.ensureSeeded()
    const assignments = read<CrewAssignment>(KEYS.CREW_ASSIGNMENTS)
    write(
      KEYS.CREW_ASSIGNMENTS,
      assignments.map((a) => (a.id === assignmentId ? { ...a, is_present: isPresent } : a))
    )
  }

  // -------------------------------------------------------------------------
  // Fault Requests
  // -------------------------------------------------------------------------
  async getFaultRequests(filters?: FaultFilters): Promise<FaultRequest[]> {
    this.ensureSeeded()
    let faults = read<FaultRequest>(KEYS.FAULT_REQUESTS)
    if (filters?.appliance_id) {
      faults = faults.filter((f) => f.appliance_id === filters.appliance_id)
    }
    if (filters?.priority) {
      faults = faults.filter((f) => f.priority === filters.priority)
    }
    if (filters?.status) {
      faults = faults.filter((f) => f.status === filters.status)
    }
    return faults
  }

  async createFaultRequest(data: Omit<FaultRequest, 'id' | 'reported_at'>): Promise<FaultRequest> {
    this.ensureSeeded()
    const newFault: FaultRequest = { ...data, id: generateId(), reported_at: now() }
    const faults = read<FaultRequest>(KEYS.FAULT_REQUESTS)
    write(KEYS.FAULT_REQUESTS, [...faults, newFault])
    return newFault
  }

  async updateFaultRequest(id: string, data: Partial<FaultRequest>): Promise<void> {
    this.ensureSeeded()
    const faults = read<FaultRequest>(KEYS.FAULT_REQUESTS)
    write(KEYS.FAULT_REQUESTS, faults.map((f) => (f.id === id ? { ...f, ...data } : f)))
  }

  async deleteFaultRequest(id: string): Promise<void> {
    this.ensureSeeded()
    const faults = read<FaultRequest>(KEYS.FAULT_REQUESTS)
    write(KEYS.FAULT_REQUESTS, faults.filter((f) => f.id !== id))
  }

  // -------------------------------------------------------------------------
  // Station Orders
  // -------------------------------------------------------------------------
  async getStationOrders(filters?: OrderFilters): Promise<StationOrder[]> {
    this.ensureSeeded()
    let orders = read<StationOrder>(KEYS.STATION_ORDERS)
    if (filters?.status) {
      orders = orders.filter((o) => o.status === filters.status)
    }
    return orders
  }

  async createStationOrder(data: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>): Promise<StationOrder> {
    this.ensureSeeded()
    const timestamp = now()
    const newOrder: StationOrder = { ...data, id: generateId(), requested_at: timestamp, updated_at: timestamp }
    const orders = read<StationOrder>(KEYS.STATION_ORDERS)
    write(KEYS.STATION_ORDERS, [...orders, newOrder])
    return newOrder
  }

  async updateStationOrder(id: string, data: Partial<StationOrder>): Promise<void> {
    this.ensureSeeded()
    const orders = read<StationOrder>(KEYS.STATION_ORDERS)
    write(
      KEYS.STATION_ORDERS,
      orders.map((o) => (o.id === id ? { ...o, ...data, updated_at: now() } : o))
    )
  }

  async deleteStationOrder(id: string): Promise<void> {
    this.ensureSeeded()
    const orders = read<StationOrder>(KEYS.STATION_ORDERS)
    write(KEYS.STATION_ORDERS, orders.filter((o) => o.id !== id))
  }

  // -------------------------------------------------------------------------
  // Handover Checklist
  // -------------------------------------------------------------------------
  async getHandoverChecklist(shiftDate: string, shiftType: Shift): Promise<HandoverChecklist | null> {
    this.ensureSeeded()
    const checklists = read<HandoverChecklist>(KEYS.HANDOVER_CHECKLISTS)
    return checklists.find((c) => c.shift_date === shiftDate && c.shift_type === shiftType) ?? null
  }

  async upsertHandoverChecklist(data: Omit<HandoverChecklist, 'id' | 'updated_at'>): Promise<HandoverChecklist> {
    this.ensureSeeded()
    const checklists = read<HandoverChecklist>(KEYS.HANDOVER_CHECKLISTS)
    const existing = checklists.find(
      (c) => c.shift_date === data.shift_date && c.shift_type === data.shift_type
    )
    if (existing) {
      const updated = { ...existing, ...data, updated_at: now() }
      write(KEYS.HANDOVER_CHECKLISTS, checklists.map((c) => (c.id === existing.id ? updated : c)))
      return updated
    }
    const newChecklist: HandoverChecklist = { ...data, id: generateId(), updated_at: now() }
    write(KEYS.HANDOVER_CHECKLISTS, [...checklists, newChecklist])
    return newChecklist
  }

  // -------------------------------------------------------------------------
  // Handover Notes
  // -------------------------------------------------------------------------
  async getHandoverNotes(shiftDate: string, shiftType?: Shift): Promise<HandoverNote[]> {
    this.ensureSeeded()
    let notes = read<HandoverNote>(KEYS.HANDOVER_NOTES)
    notes = notes.filter((n) => n.shift_date === shiftDate)
    if (shiftType) {
      notes = notes.filter((n) => n.shift_type === shiftType)
    }
    return notes
  }

  async createHandoverNote(data: Omit<HandoverNote, 'id' | 'created_at'>): Promise<HandoverNote> {
    this.ensureSeeded()
    const newNote: HandoverNote = { ...data, id: generateId(), created_at: now() }
    const notes = read<HandoverNote>(KEYS.HANDOVER_NOTES)
    write(KEYS.HANDOVER_NOTES, [...notes, newNote])
    return newNote
  }

  async deleteHandoverNote(id: string): Promise<void> {
    this.ensureSeeded()
    const notes = read<HandoverNote>(KEYS.HANDOVER_NOTES)
    write(KEYS.HANDOVER_NOTES, notes.filter((n) => n.id !== id))
  }

  // -------------------------------------------------------------------------
  // Calendar Events
  // -------------------------------------------------------------------------
  async getCalendarEvents(range: DateRange): Promise<CalendarEvent[]> {
    this.ensureSeeded()
    const events = read<CalendarEvent>(KEYS.CALENDAR_EVENTS)
    return events.filter((e) => {
      const startDate = e.start_time.slice(0, 10)
      return startDate >= range.start && startDate <= range.end
    })
  }

  async createCalendarEvent(data: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    this.ensureSeeded()
    const newEvent: CalendarEvent = { ...data, id: generateId() }
    const events = read<CalendarEvent>(KEYS.CALENDAR_EVENTS)
    write(KEYS.CALENDAR_EVENTS, [...events, newEvent])
    return newEvent
  }

  async updateCalendarEvent(id: string, data: Partial<CalendarEvent>): Promise<void> {
    this.ensureSeeded()
    const events = read<CalendarEvent>(KEYS.CALENDAR_EVENTS)
    write(KEYS.CALENDAR_EVENTS, events.map((e) => (e.id === id ? { ...e, ...data } : e)))
  }

  async deleteCalendarEvent(id: string): Promise<void> {
    this.ensureSeeded()
    const events = read<CalendarEvent>(KEYS.CALENDAR_EVENTS)
    write(KEYS.CALENDAR_EVENTS, events.filter((e) => e.id !== id))
  }

  // -------------------------------------------------------------------------
  // Shift Roster
  // -------------------------------------------------------------------------
  async getShiftRoster(range: DateRange): Promise<ShiftRoster[]> {
    this.ensureSeeded()
    const roster = read<ShiftRoster>(KEYS.SHIFT_ROSTER)
    return roster.filter((r) => r.date >= range.start && r.date <= range.end)
  }

  async upsertShiftRoster(data: Omit<ShiftRoster, 'id'>): Promise<ShiftRoster> {
    this.ensureSeeded()
    const roster = read<ShiftRoster>(KEYS.SHIFT_ROSTER)
    const existing = roster.find(
      (r) => r.date === data.date && r.shift_type === data.shift_type
    )
    if (existing) {
      const updated = { ...existing, ...data }
      write(KEYS.SHIFT_ROSTER, roster.map((r) => (r.id === existing.id ? updated : r)))
      return updated
    }
    const newEntry: ShiftRoster = { ...data, id: generateId() }
    write(KEYS.SHIFT_ROSTER, [...roster, newEntry])
    return newEntry
  }

  // -------------------------------------------------------------------------
  // Works Requests
  // -------------------------------------------------------------------------
  async getWorksRequests(filters?: WorksFilters): Promise<WorksRequest[]> {
    this.ensureSeeded()
    let requests = read<WorksRequest>(KEYS.WORKS_REQUESTS)
    if (filters?.status) {
      requests = requests.filter((r) => r.status === filters.status)
    }
    if (filters?.priority) {
      requests = requests.filter((r) => r.priority === filters.priority)
    }
    return requests
  }

  async createWorksRequest(data: Omit<WorksRequest, 'id' | 'submitted_at'>): Promise<WorksRequest> {
    this.ensureSeeded()
    const newRequest: WorksRequest = { ...data, id: generateId(), submitted_at: now() }
    const requests = read<WorksRequest>(KEYS.WORKS_REQUESTS)
    write(KEYS.WORKS_REQUESTS, [...requests, newRequest])
    return newRequest
  }

  async updateWorksRequest(id: string, data: Partial<WorksRequest>): Promise<void> {
    this.ensureSeeded()
    const requests = read<WorksRequest>(KEYS.WORKS_REQUESTS)
    write(KEYS.WORKS_REQUESTS, requests.map((r) => (r.id === id ? { ...r, ...data } : r)))
  }

  async deleteWorksRequest(id: string): Promise<void> {
    this.ensureSeeded()
    const requests = read<WorksRequest>(KEYS.WORKS_REQUESTS)
    write(KEYS.WORKS_REQUESTS, requests.filter((r) => r.id !== id))
  }

  // -------------------------------------------------------------------------
  // Weather (mock — no external API)
  // -------------------------------------------------------------------------
  async getWeather(_location: string): Promise<WeatherData> {
    return {
      current: {
        temperature: 28,
        condition: 'Partly Cloudy',
        icon: 'partly-cloudy',
        wind_speed: 18,
        wind_direction: 'SW',
        humidity: 52,
        rain_chance: 10,
      },
      hourly: [
        { time: '08:00', temperature: 22, condition: 'Sunny', rain_chance: 5 },
        { time: '09:00', temperature: 24, condition: 'Sunny', rain_chance: 5 },
        { time: '10:00', temperature: 26, condition: 'Partly Cloudy', rain_chance: 8 },
        { time: '11:00', temperature: 27, condition: 'Partly Cloudy', rain_chance: 10 },
        { time: '12:00', temperature: 28, condition: 'Partly Cloudy', rain_chance: 10 },
        { time: '13:00', temperature: 30, condition: 'Partly Cloudy', rain_chance: 15 },
        { time: '14:00', temperature: 31, condition: 'Cloudy', rain_chance: 20 },
        { time: '15:00', temperature: 30, condition: 'Cloudy', rain_chance: 25 },
        { time: '16:00', temperature: 29, condition: 'Partly Cloudy', rain_chance: 15 },
        { time: '17:00', temperature: 27, condition: 'Sunny', rain_chance: 8 },
        { time: '18:00', temperature: 25, condition: 'Sunny', rain_chance: 5 },
      ],
      daily: [
        {
          date: '2026-03-25',
          high: 31,
          low: 20,
          condition: 'Partly Cloudy',
          icon: 'partly-cloudy',
          rain_chance: 15,
          wind_speed: 18,
          humidity: 52,
          uv_index: 8,
        },
        {
          date: '2026-03-26',
          high: 33,
          low: 21,
          condition: 'Sunny',
          icon: 'sunny',
          rain_chance: 5,
          wind_speed: 12,
          humidity: 45,
          uv_index: 9,
        },
        {
          date: '2026-03-27',
          high: 29,
          low: 19,
          condition: 'Cloudy',
          icon: 'cloudy',
          rain_chance: 30,
          wind_speed: 22,
          humidity: 65,
          uv_index: 5,
        },
        {
          date: '2026-03-28',
          high: 25,
          low: 17,
          condition: 'Showers',
          icon: 'showers',
          rain_chance: 70,
          wind_speed: 28,
          humidity: 78,
          uv_index: 3,
        },
        {
          date: '2026-03-29',
          high: 27,
          low: 18,
          condition: 'Partly Cloudy',
          icon: 'partly-cloudy',
          rain_chance: 20,
          wind_speed: 16,
          humidity: 58,
          uv_index: 7,
        },
        {
          date: '2026-03-30',
          high: 30,
          low: 20,
          condition: 'Sunny',
          icon: 'sunny',
          rain_chance: 5,
          wind_speed: 14,
          humidity: 48,
          uv_index: 8,
        },
        {
          date: '2026-03-31',
          high: 32,
          low: 21,
          condition: 'Sunny',
          icon: 'sunny',
          rain_chance: 5,
          wind_speed: 10,
          humidity: 44,
          uv_index: 9,
        },
      ],
    }
  }
}
