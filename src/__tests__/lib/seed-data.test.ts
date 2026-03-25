import { describe, it, expect } from 'vitest'
import { seedData } from '@/lib/data/seed-data'

describe('seedData', () => {
  describe('crewMembers', () => {
    it('has 15 or more entries', () => {
      expect(seedData.crewMembers.length).toBeGreaterThanOrEqual(15)
    })

    it('every member has required fields: id, id_number, name, rank', () => {
      for (const member of seedData.crewMembers) {
        expect(member.id).toBeTruthy()
        expect(member.id_number).toBeTruthy()
        expect(member.name).toBeTruthy()
        expect(member.rank).toBeTruthy()
      }
    })

    it('id_numbers are unique', () => {
      const ids = seedData.crewMembers.map((m) => m.id_number)
      const unique = new Set(ids)
      expect(unique.size).toBe(ids.length)
    })

    it('members have varied ranks', () => {
      const ranks = new Set(seedData.crewMembers.map((m) => m.rank))
      expect(ranks.size).toBeGreaterThanOrEqual(3)
    })
  })

  describe('appliances', () => {
    it('has between 3 and 5 appliances', () => {
      expect(seedData.appliances.length).toBeGreaterThanOrEqual(3)
      expect(seedData.appliances.length).toBeLessThanOrEqual(5)
    })

    it('every appliance has appliance_id and call_sign', () => {
      for (const appliance of seedData.appliances) {
        expect(appliance.appliance_id).toBeTruthy()
        expect(appliance.call_sign).toBeTruthy()
      }
    })

    it('includes PH431, PH432, PH441, PH461', () => {
      const callSigns = seedData.appliances.map((a) => a.call_sign)
      expect(callSigns).toContain('PH431')
      expect(callSigns).toContain('PH432')
      expect(callSigns).toContain('PH441')
      expect(callSigns).toContain('PH461')
    })
  })

  describe('crewAssignments', () => {
    it('all call_signs reference valid appliances', () => {
      const validCallSigns = new Set(seedData.appliances.map((a) => a.call_sign))
      for (const assignment of seedData.crewAssignments) {
        expect(validCallSigns.has(assignment.call_sign)).toBe(true)
      }
    })

    it('all crew_member_ids reference valid crew members', () => {
      const validIds = new Set(seedData.crewMembers.map((m) => m.id))
      for (const assignment of seedData.crewAssignments) {
        expect(validIds.has(assignment.crew_member_id)).toBe(true)
      }
    })

    it('assignments have is_present field', () => {
      for (const assignment of seedData.crewAssignments) {
        expect(assignment).toHaveProperty('is_present')
        expect(typeof assignment.is_present).toBe('boolean')
      }
    })
  })

  describe('faultRequests', () => {
    it('has 5 or more fault requests', () => {
      expect(seedData.faultRequests.length).toBeGreaterThanOrEqual(5)
    })

    it('all appliance_ids reference valid appliances', () => {
      const validIds = new Set(seedData.appliances.map((a) => a.appliance_id))
      for (const fault of seedData.faultRequests) {
        expect(validIds.has(fault.appliance_id)).toBe(true)
      }
    })

    it('has mixed priorities', () => {
      const priorities = new Set(seedData.faultRequests.map((f) => f.priority))
      expect(priorities.size).toBeGreaterThanOrEqual(2)
    })

    it('has mixed statuses', () => {
      const statuses = new Set(seedData.faultRequests.map((f) => f.status))
      expect(statuses.size).toBeGreaterThanOrEqual(2)
    })
  })

  describe('shiftRoster', () => {
    it('has at least 2 entries', () => {
      expect(seedData.shiftRoster.length).toBeGreaterThanOrEqual(2)
    })

    it('every entry has platoon field', () => {
      for (const entry of seedData.shiftRoster) {
        expect(entry).toHaveProperty('platoon')
        expect(entry.platoon).toBeTruthy()
      }
    })
  })

  describe('stationOrders', () => {
    it('has 8 or more entries', () => {
      expect(seedData.stationOrders.length).toBeGreaterThanOrEqual(8)
    })

    it('has mixed statuses', () => {
      const statuses = new Set(seedData.stationOrders.map((o) => o.status))
      expect(statuses.size).toBeGreaterThanOrEqual(3)
    })
  })

  describe('handoverChecklist', () => {
    it('exists', () => {
      expect(seedData.handoverChecklist).toBeTruthy()
    })

    it('has 6 items', () => {
      expect(seedData.handoverChecklist.items).toHaveLength(6)
    })

    it('items have label and checked fields', () => {
      for (const item of seedData.handoverChecklist.items) {
        expect(item).toHaveProperty('label')
        expect(item).toHaveProperty('checked')
      }
    })
  })

  describe('handoverNotes', () => {
    it('has 3 or more entries', () => {
      expect(seedData.handoverNotes.length).toBeGreaterThanOrEqual(3)
    })

    it('every note has shift_type field', () => {
      for (const note of seedData.handoverNotes) {
        expect(note).toHaveProperty('shift_type')
      }
    })
  })

  describe('calendarEvents', () => {
    it('has 8 or more entries', () => {
      expect(seedData.calendarEvents.length).toBeGreaterThanOrEqual(8)
    })

    it('has varied event types', () => {
      const types = new Set(seedData.calendarEvents.map((e) => e.type))
      expect(types.size).toBeGreaterThanOrEqual(3)
    })
  })

  describe('worksRequests', () => {
    it('has 4 or more entries', () => {
      expect(seedData.worksRequests.length).toBeGreaterThanOrEqual(4)
    })

    it('has mixed statuses', () => {
      const statuses = new Set(seedData.worksRequests.map((w) => w.status))
      expect(statuses.size).toBeGreaterThanOrEqual(2)
    })

    it('has mixed priorities', () => {
      const priorities = new Set(seedData.worksRequests.map((w) => w.priority))
      expect(priorities.size).toBeGreaterThanOrEqual(2)
    })
  })
})
