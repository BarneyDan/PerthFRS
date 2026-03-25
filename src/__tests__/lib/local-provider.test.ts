import { describe, it, expect, beforeEach, vi } from 'vitest'
import { LocalStorageProvider } from '@/lib/data/local-provider'

// ---------------------------------------------------------------------------
// localStorage mock (vitest / jsdom provide localStorage but we clear it
// between each test to keep tests isolated)
// ---------------------------------------------------------------------------

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

// ---------------------------------------------------------------------------
// Seeding behaviour
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — seeding', () => {
  it('seeds crew members on first getCrewMembers call', async () => {
    const provider = new LocalStorageProvider()
    const members = await provider.getCrewMembers()
    expect(members.length).toBeGreaterThanOrEqual(15)
  })

  it('does not duplicate data when called twice', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const members = await provider.getCrewMembers()
    expect(members.length).toBeGreaterThanOrEqual(15)
    // No duplicates — ids should be unique
    const ids = members.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('seeds appliances on first getAppliances call', async () => {
    const provider = new LocalStorageProvider()
    const appliances = await provider.getAppliances()
    expect(appliances.length).toBeGreaterThanOrEqual(3)
  })
})

// ---------------------------------------------------------------------------
// Appliances
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — getAppliances', () => {
  it('returns appliances with appliance_id and call_sign', async () => {
    const provider = new LocalStorageProvider()
    const appliances = await provider.getAppliances()
    for (const a of appliances) {
      expect(a).toHaveProperty('appliance_id')
      expect(a).toHaveProperty('call_sign')
      expect(a.appliance_id).toBeTruthy()
      expect(a.call_sign).toBeTruthy()
    }
  })

  it('includes PH431 and PH461 call signs', async () => {
    const provider = new LocalStorageProvider()
    const appliances = await provider.getAppliances()
    const callSigns = appliances.map((a) => a.call_sign)
    expect(callSigns).toContain('PH431')
    expect(callSigns).toContain('PH461')
  })
})

// ---------------------------------------------------------------------------
// Crew Members
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — crew members', () => {
  it('createCrewMember stores and retrieves the new member', async () => {
    const provider = new LocalStorageProvider()
    const created = await provider.createCrewMember({
      id_number: 'FF099',
      name: 'Test Member',
      rank: 'Firefighter',
      qualifications: ['BA'],
      al_group: null,
      platoon_sub: null,
      platoon_temp: null,
      position_type: 'casual',
    })
    expect(created.id).toBeTruthy()
    expect(created.created_at).toBeTruthy()

    const members = await provider.getCrewMembers()
    const found = members.find((m) => m.id === created.id)
    expect(found).toBeDefined()
    expect(found?.name).toBe('Test Member')
  })

  it('updateCrewMember changes the rank', async () => {
    const provider = new LocalStorageProvider()
    const members = await provider.getCrewMembers()
    const target = members[0]
    await provider.updateCrewMember(target.id, { rank: 'Station Officer' })
    const updated = await provider.getCrewMembers()
    const found = updated.find((m) => m.id === target.id)
    expect(found?.rank).toBe('Station Officer')
  })

  it('deleteCrewMember removes the member', async () => {
    const provider = new LocalStorageProvider()
    const members = await provider.getCrewMembers()
    const target = members[0]
    await provider.deleteCrewMember(target.id)
    const after = await provider.getCrewMembers()
    expect(after.find((m) => m.id === target.id)).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Crew Assignments
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — crew assignments', () => {
  it('returns crew assignments filtered by shift (day)', async () => {
    const provider = new LocalStorageProvider()
    const assignments = await provider.getCrewAssignments('day')
    expect(assignments.length).toBeGreaterThan(0)
    for (const a of assignments) {
      expect(a.shift).toBe('day')
    }
  })

  it('returns crew assignments filtered by shift (night)', async () => {
    const provider = new LocalStorageProvider()
    const assignments = await provider.getCrewAssignments('night')
    for (const a of assignments) {
      expect(a.shift).toBe('night')
    }
  })

  it('togglePresence updates is_present to true', async () => {
    const provider = new LocalStorageProvider()
    const assignments = await provider.getCrewAssignments('day')
    const absent = assignments.find((a) => a.is_present === false)
    if (!absent) {
      // If all are present, skip
      return
    }
    await provider.togglePresence(absent.id, true)
    const updated = await provider.getCrewAssignments('day')
    const found = updated.find((a) => a.id === absent.id)
    expect(found?.is_present).toBe(true)
  })

  it('togglePresence updates is_present to false', async () => {
    const provider = new LocalStorageProvider()
    const assignments = await provider.getCrewAssignments('day')
    const present = assignments.find((a) => a.is_present === true)
    if (!present) return
    await provider.togglePresence(present.id, false)
    const updated = await provider.getCrewAssignments('day')
    const found = updated.find((a) => a.id === present.id)
    expect(found?.is_present).toBe(false)
  })

  it('createCrewAssignment stores new assignment', async () => {
    const provider = new LocalStorageProvider()
    const appliances = await provider.getAppliances()
    const members = await provider.getCrewMembers()
    const created = await provider.createCrewAssignment({
      crew_member_id: members[0].id,
      call_sign: appliances[0].call_sign,
      position: 'OIC',
      shift: 'day',
      is_present: false,
    })
    expect(created.id).toBeTruthy()
    const assignments = await provider.getCrewAssignments('day')
    expect(assignments.find((a) => a.id === created.id)).toBeDefined()
  })
})

// ---------------------------------------------------------------------------
// Fault Requests
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — fault requests', () => {
  it('returns all fault requests when no filter', async () => {
    const provider = new LocalStorageProvider()
    const faults = await provider.getFaultRequests()
    expect(faults.length).toBeGreaterThanOrEqual(5)
  })

  it('filters fault requests by status', async () => {
    const provider = new LocalStorageProvider()
    const open = await provider.getFaultRequests({ status: 'open' })
    for (const f of open) {
      expect(f.status).toBe('open')
    }
  })

  it('filters fault requests by priority', async () => {
    const provider = new LocalStorageProvider()
    const urgent = await provider.getFaultRequests({ priority: 'urgent' })
    for (const f of urgent) {
      expect(f.priority).toBe('urgent')
    }
  })

  it('filters fault requests by appliance_id', async () => {
    const provider = new LocalStorageProvider()
    const appliances = await provider.getAppliances()
    const appId = appliances[0].appliance_id
    const faults = await provider.getFaultRequests({ appliance_id: appId })
    for (const f of faults) {
      expect(f.appliance_id).toBe(appId)
    }
  })

  it('creates and retrieves a fault request', async () => {
    const provider = new LocalStorageProvider()
    const appliances = await provider.getAppliances()
    const created = await provider.createFaultRequest({
      appliance_id: appliances[0].appliance_id,
      description: 'Test fault description',
      priority: 'low',
      status: 'open',
    })
    expect(created.id).toBeTruthy()
    expect(created.reported_at).toBeTruthy()

    const faults = await provider.getFaultRequests()
    expect(faults.find((f) => f.id === created.id)).toBeDefined()
  })

  it('updateFaultRequest changes status', async () => {
    const provider = new LocalStorageProvider()
    const faults = await provider.getFaultRequests()
    const target = faults[0]
    await provider.updateFaultRequest(target.id, { status: 'resolved' })
    const updated = await provider.getFaultRequests()
    expect(updated.find((f) => f.id === target.id)?.status).toBe('resolved')
  })

  it('deleteFaultRequest removes the record', async () => {
    const provider = new LocalStorageProvider()
    const faults = await provider.getFaultRequests()
    const target = faults[0]
    await provider.deleteFaultRequest(target.id)
    const after = await provider.getFaultRequests()
    expect(after.find((f) => f.id === target.id)).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Station Orders
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — station orders', () => {
  it('returns all orders when no filter', async () => {
    const provider = new LocalStorageProvider()
    const orders = await provider.getStationOrders()
    expect(orders.length).toBeGreaterThanOrEqual(8)
  })

  it('filters orders by status', async () => {
    const provider = new LocalStorageProvider()
    const delivered = await provider.getStationOrders({ status: 'delivered' })
    for (const o of delivered) {
      expect(o.status).toBe('delivered')
    }
  })

  it('creates and retrieves a station order', async () => {
    const provider = new LocalStorageProvider()
    const created = await provider.createStationOrder({
      item: 'Test item',
      quantity: 2,
      status: 'requested',
      requested_by: 'crew-001',
    })
    expect(created.id).toBeTruthy()
    expect(created.requested_at).toBeTruthy()
    const orders = await provider.getStationOrders()
    expect(orders.find((o) => o.id === created.id)).toBeDefined()
  })
})

// ---------------------------------------------------------------------------
// Handover
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — handover checklist', () => {
  it('returns checklist for today', async () => {
    const provider = new LocalStorageProvider()
    // Seed first
    await provider.getCrewMembers()
    const checklist = await provider.getHandoverChecklist('2026-03-25', 'day')
    expect(checklist).not.toBeNull()
    expect(checklist?.items).toHaveLength(6)
  })

  it('upserts a new checklist', async () => {
    const provider = new LocalStorageProvider()
    const upserted = await provider.upsertHandoverChecklist({
      shift_date: '2026-03-26',
      shift_type: 'day',
      items: [{ label: 'Check pumps', checked: false }],
    })
    expect(upserted.id).toBeTruthy()
    const retrieved = await provider.getHandoverChecklist('2026-03-26', 'day')
    expect(retrieved?.items[0].label).toBe('Check pumps')
  })
})

describe('LocalStorageProvider — handover notes', () => {
  it('returns notes for a given date', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const notes = await provider.getHandoverNotes('2026-03-25')
    expect(notes.length).toBeGreaterThan(0)
  })

  it('filters notes by shift_type', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const notes = await provider.getHandoverNotes('2026-03-25', 'day')
    for (const n of notes) {
      expect(n.shift_type).toBe('day')
    }
  })

  it('creates and retrieves a handover note', async () => {
    const provider = new LocalStorageProvider()
    const created = await provider.createHandoverNote({
      shift_date: '2026-03-26',
      shift_type: 'night',
      author: 'Test Author',
      content: 'Test note content',
    })
    expect(created.id).toBeTruthy()
    expect(created.created_at).toBeTruthy()
    const notes = await provider.getHandoverNotes('2026-03-26', 'night')
    expect(notes.find((n) => n.id === created.id)).toBeDefined()
  })

  it('deleteHandoverNote removes the note', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const notes = await provider.getHandoverNotes('2026-03-25')
    const target = notes[0]
    await provider.deleteHandoverNote(target.id)
    const after = await provider.getHandoverNotes('2026-03-25')
    expect(after.find((n) => n.id === target.id)).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Calendar Events
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — calendar events', () => {
  it('returns events within a date range', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const events = await provider.getCalendarEvents({
      start: '2026-03-01',
      end: '2026-05-01',
    })
    expect(events.length).toBeGreaterThanOrEqual(8)
  })

  it('returns empty array for range with no events', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const events = await provider.getCalendarEvents({
      start: '2020-01-01',
      end: '2020-01-02',
    })
    expect(events).toEqual([])
  })

  it('creates and retrieves a calendar event', async () => {
    const provider = new LocalStorageProvider()
    const created = await provider.createCalendarEvent({
      title: 'New Test Event',
      type: 'meeting',
      start_time: '2026-04-30T09:00:00.000Z',
      end_time: null,
      description: null,
    })
    expect(created.id).toBeTruthy()
    const events = await provider.getCalendarEvents({
      start: '2026-04-29',
      end: '2026-05-01',
    })
    expect(events.find((e) => e.id === created.id)).toBeDefined()
  })
})

// ---------------------------------------------------------------------------
// Shift Roster
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — shift roster', () => {
  it('returns roster entries within a date range', async () => {
    const provider = new LocalStorageProvider()
    await provider.getCrewMembers()
    const roster = await provider.getShiftRoster({
      start: '2026-03-24',
      end: '2026-03-27',
    })
    expect(roster.length).toBeGreaterThanOrEqual(2)
    for (const r of roster) {
      expect(r).toHaveProperty('platoon')
    }
  })

  it('upserts a new roster entry', async () => {
    const provider = new LocalStorageProvider()
    const upserted = await provider.upsertShiftRoster({
      date: '2026-04-01',
      shift_type: 'day',
      platoon: 'Red',
      crew_members: ['crew-001', 'crew-002'],
    })
    expect(upserted.id).toBeTruthy()
    const roster = await provider.getShiftRoster({
      start: '2026-04-01',
      end: '2026-04-02',
    })
    expect(roster.find((r) => r.id === upserted.id)).toBeDefined()
  })
})

// ---------------------------------------------------------------------------
// Works Requests
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — works requests', () => {
  it('returns all works requests with no filter', async () => {
    const provider = new LocalStorageProvider()
    const requests = await provider.getWorksRequests()
    expect(requests.length).toBeGreaterThanOrEqual(4)
  })

  it('filters works requests by status', async () => {
    const provider = new LocalStorageProvider()
    const newRequests = await provider.getWorksRequests({ status: 'new' })
    for (const r of newRequests) {
      expect(r.status).toBe('new')
    }
  })

  it('filters works requests by priority', async () => {
    const provider = new LocalStorageProvider()
    const high = await provider.getWorksRequests({ priority: 'high' })
    for (const r of high) {
      expect(r.priority).toBe('high')
    }
  })

  it('creates and retrieves a works request', async () => {
    const provider = new LocalStorageProvider()
    const created = await provider.createWorksRequest({
      title: 'Test works request',
      description: 'Test description',
      status: 'new',
      priority: 'medium',
    })
    expect(created.id).toBeTruthy()
    expect(created.submitted_at).toBeTruthy()
    const requests = await provider.getWorksRequests()
    expect(requests.find((r) => r.id === created.id)).toBeDefined()
  })

  it('updateWorksRequest changes status', async () => {
    const provider = new LocalStorageProvider()
    const requests = await provider.getWorksRequests()
    const target = requests[0]
    await provider.updateWorksRequest(target.id, { status: 'completed' })
    const updated = await provider.getWorksRequests()
    expect(updated.find((r) => r.id === target.id)?.status).toBe('completed')
  })

  it('deleteWorksRequest removes the record', async () => {
    const provider = new LocalStorageProvider()
    const requests = await provider.getWorksRequests()
    const target = requests[0]
    await provider.deleteWorksRequest(target.id)
    const after = await provider.getWorksRequests()
    expect(after.find((r) => r.id === target.id)).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Weather
// ---------------------------------------------------------------------------

describe('LocalStorageProvider — getWeather', () => {
  it('returns mock weather data with expected shape', async () => {
    const provider = new LocalStorageProvider()
    const weather = await provider.getWeather('Perth')
    expect(weather.current).toBeDefined()
    expect(typeof weather.current.temperature).toBe('number')
    expect(typeof weather.current.condition).toBe('string')
    expect(Array.isArray(weather.hourly)).toBe(true)
    expect(Array.isArray(weather.daily)).toBe(true)
    expect(weather.daily.length).toBeGreaterThan(0)
  })
})
