import type { DataProvider } from './provider'
import type {
  CrewMember, Appliance, CrewAssignment, FaultRequest,
  StationOrder, HandoverChecklist, HandoverNote, CalendarEvent,
  ShiftRoster, WorksRequest, WeatherData,
  Shift, FaultFilters, OrderFilters, WorksFilters, DateRange
} from './types'
import { supabase } from './supabase-client'

export class SupabaseProvider implements DataProvider {

  // -------------------------------------------------------------------------
  // Crew Members
  // -------------------------------------------------------------------------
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

  async updateCrewMember(id: string, updates: Partial<CrewMember>): Promise<void> {
    const { error } = await supabase.from('crew_members').update(updates).eq('id', id)
    if (error) throw error
  }

  async deleteCrewMember(id: string): Promise<void> {
    const { error } = await supabase.from('crew_members').delete().eq('id', id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Appliances
  // -------------------------------------------------------------------------
  async getAppliances(): Promise<Appliance[]> {
    const { data, error } = await supabase.from('appliances').select('*').order('call_sign')
    if (error) throw error
    return data
  }

  async createAppliance(input: Omit<Appliance, 'appliance_id'>): Promise<Appliance> {
    const { data, error } = await supabase.from('appliances').insert(input).select().single()
    if (error) throw error
    return data
  }

  async deleteAppliance(appliance_id: string): Promise<void> {
    const { error } = await supabase.from('appliances').delete().eq('appliance_id', appliance_id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Crew Assignments
  // -------------------------------------------------------------------------
  async getCrewAssignments(shift: Shift): Promise<CrewAssignment[]> {
    const { data, error } = await supabase
      .from('crew_assignments')
      .select('*')
      .eq('shift', shift)
      .order('assigned_at', { ascending: false })
    if (error) throw error
    return data
  }

  async updateCrewAssignment(id: string, updates: Partial<CrewAssignment>): Promise<void> {
    const { error } = await supabase.from('crew_assignments').update(updates).eq('id', id)
    if (error) throw error
  }

  async createCrewAssignment(input: Omit<CrewAssignment, 'id' | 'assigned_at'>): Promise<CrewAssignment> {
    const { data, error } = await supabase.from('crew_assignments').insert(input).select().single()
    if (error) throw error
    return data
  }

  async deleteCrewAssignment(id: string): Promise<void> {
    const { error } = await supabase.from('crew_assignments').delete().eq('id', id)
    if (error) throw error
  }

  async togglePresence(assignmentId: string, isPresent: boolean): Promise<void> {
    const { error } = await supabase
      .from('crew_assignments')
      .update({ is_present: isPresent })
      .eq('id', assignmentId)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Fault Requests
  // -------------------------------------------------------------------------
  async getFaultRequests(filters?: FaultFilters): Promise<FaultRequest[]> {
    let query = supabase.from('fault_requests').select('*')
    if (filters?.appliance_id) query = query.eq('appliance_id', filters.appliance_id)
    if (filters?.priority) query = query.eq('priority', filters.priority)
    if (filters?.status) query = query.eq('status', filters.status)
    const { data, error } = await query.order('reported_at', { ascending: false })
    if (error) throw error
    return data
  }

  async createFaultRequest(input: Omit<FaultRequest, 'id' | 'reported_at'>): Promise<FaultRequest> {
    const { data, error } = await supabase.from('fault_requests').insert(input).select().single()
    if (error) throw error
    return data
  }

  async updateFaultRequest(id: string, updates: Partial<FaultRequest>): Promise<void> {
    const { error } = await supabase.from('fault_requests').update(updates).eq('id', id)
    if (error) throw error
  }

  async deleteFaultRequest(id: string): Promise<void> {
    const { error } = await supabase.from('fault_requests').delete().eq('id', id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Station Orders
  // -------------------------------------------------------------------------
  async getStationOrders(filters?: OrderFilters): Promise<StationOrder[]> {
    let query = supabase.from('station_orders').select('*')
    if (filters?.status) query = query.eq('status', filters.status)
    const { data, error } = await query.order('requested_at', { ascending: false })
    if (error) throw error
    return data
  }

  async createStationOrder(input: Omit<StationOrder, 'id' | 'requested_at' | 'updated_at'>): Promise<StationOrder> {
    const { data, error } = await supabase.from('station_orders').insert(input).select().single()
    if (error) throw error
    return data
  }

  async updateStationOrder(id: string, updates: Partial<StationOrder>): Promise<void> {
    const { error } = await supabase
      .from('station_orders')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  }

  async deleteStationOrder(id: string): Promise<void> {
    const { error } = await supabase.from('station_orders').delete().eq('id', id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Handover Checklist
  // -------------------------------------------------------------------------
  async getHandoverChecklist(shiftDate: string, shiftType: Shift): Promise<HandoverChecklist | null> {
    const { data, error } = await supabase
      .from('handover_checklists')
      .select('*')
      .eq('shift_date', shiftDate)
      .eq('shift_type', shiftType)
      .maybeSingle()
    if (error) throw error
    return data
  }

  async upsertHandoverChecklist(input: Omit<HandoverChecklist, 'id' | 'updated_at'>): Promise<HandoverChecklist> {
    const { data, error } = await supabase
      .from('handover_checklists')
      .upsert(input, { onConflict: 'shift_date,shift_type' })
      .select()
      .single()
    if (error) throw error
    return data
  }

  // -------------------------------------------------------------------------
  // Handover Notes
  // -------------------------------------------------------------------------
  async getHandoverNotes(shiftDate: string, shiftType?: Shift): Promise<HandoverNote[]> {
    let query = supabase
      .from('handover_notes')
      .select('*')
      .eq('shift_date', shiftDate)
    if (shiftType) query = query.eq('shift_type', shiftType)
    const { data, error } = await query.order('created_at', { ascending: true })
    if (error) throw error
    return data
  }

  async createHandoverNote(input: Omit<HandoverNote, 'id' | 'created_at'>): Promise<HandoverNote> {
    const { data, error } = await supabase.from('handover_notes').insert(input).select().single()
    if (error) throw error
    return data
  }

  async deleteHandoverNote(id: string): Promise<void> {
    const { error } = await supabase.from('handover_notes').delete().eq('id', id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Calendar Events
  // -------------------------------------------------------------------------
  async getCalendarEvents(range: DateRange): Promise<CalendarEvent[]> {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .gte('start_time', range.start)
      .lte('start_time', range.end + 'T23:59:59')
      .order('start_time', { ascending: true })
    if (error) throw error
    return data
  }

  async createCalendarEvent(input: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    const { data, error } = await supabase.from('calendar_events').insert(input).select().single()
    if (error) throw error
    return data
  }

  async updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): Promise<void> {
    const { error } = await supabase.from('calendar_events').update(updates).eq('id', id)
    if (error) throw error
  }

  async deleteCalendarEvent(id: string): Promise<void> {
    const { error } = await supabase.from('calendar_events').delete().eq('id', id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Shift Roster
  // -------------------------------------------------------------------------
  async getShiftRoster(range: DateRange): Promise<ShiftRoster[]> {
    const { data, error } = await supabase
      .from('shift_roster')
      .select('*')
      .gte('date', range.start)
      .lte('date', range.end)
      .order('date', { ascending: true })
    if (error) throw error
    return data
  }

  async upsertShiftRoster(input: Omit<ShiftRoster, 'id'>): Promise<ShiftRoster> {
    const { data, error } = await supabase
      .from('shift_roster')
      .upsert(input, { onConflict: 'date,shift_type' })
      .select()
      .single()
    if (error) throw error
    return data
  }

  // -------------------------------------------------------------------------
  // Works Requests
  // -------------------------------------------------------------------------
  async getWorksRequests(filters?: WorksFilters): Promise<WorksRequest[]> {
    let query = supabase.from('works_requests').select('*')
    if (filters?.status) query = query.eq('status', filters.status)
    if (filters?.priority) query = query.eq('priority', filters.priority)
    const { data, error } = await query.order('submitted_at', { ascending: false })
    if (error) throw error
    return data
  }

  async createWorksRequest(input: Omit<WorksRequest, 'id' | 'submitted_at'>): Promise<WorksRequest> {
    const { data, error } = await supabase.from('works_requests').insert(input).select().single()
    if (error) throw error
    return data
  }

  async updateWorksRequest(id: string, updates: Partial<WorksRequest>): Promise<void> {
    const { error } = await supabase.from('works_requests').update(updates).eq('id', id)
    if (error) throw error
  }

  async deleteWorksRequest(id: string): Promise<void> {
    const { error } = await supabase.from('works_requests').delete().eq('id', id)
    if (error) throw error
  }

  // -------------------------------------------------------------------------
  // Weather (delegates to external API)
  // -------------------------------------------------------------------------
  async getWeather(_location: string): Promise<WeatherData> {
    const { fetchWeather } = await import('@/lib/weather')
    return fetchWeather()
  }
}
