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
