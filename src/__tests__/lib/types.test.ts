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
