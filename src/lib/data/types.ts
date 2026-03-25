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
