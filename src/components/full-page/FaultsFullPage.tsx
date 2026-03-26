'use client'

import { useState, useMemo } from 'react'
import { useFaultRequests } from '@/lib/queries/use-faults'
import { useAppliances } from '@/lib/queries/use-crew'
import type { FaultPriority, FaultStatus } from '@/lib/data/types'
import { BackToDashboard } from './BackToDashboard'
import { PageTransition } from '@/components/PageTransition'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'

type SortField = 'date' | 'priority'
type SortDir = 'asc' | 'desc'

const priorityOrder: Record<FaultPriority, number> = {
  urgent: 0,
  standard: 1,
  low: 2,
}

function priorityBadgeClass(priority: FaultPriority) {
  switch (priority) {
    case 'urgent':
      return 'badge-urgent'
    case 'standard':
      return 'badge-standard'
    case 'low':
      return 'badge-low'
  }
}

function statusBadgeClass(status: FaultStatus) {
  switch (status) {
    case 'open':
      return 'badge-new'
    case 'in_progress':
      return 'badge-in-progress'
    case 'resolved':
      return 'badge-completed'
  }
}

function statusLabel(status: FaultStatus) {
  switch (status) {
    case 'open':
      return 'Open'
    case 'in_progress':
      return 'In Progress'
    case 'resolved':
      return 'Resolved'
  }
}

export function FaultsFullPage() {
  const [filterAppliance, setFilterAppliance] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  // Build query filters
  const queryFilters = useMemo(() => {
    const f: { appliance_id?: string; priority?: FaultPriority; status?: FaultStatus } = {}
    if (filterAppliance !== 'all') {
      // We need to find the appliance_id for this call_sign — we'll filter client-side instead
    }
    if (filterPriority !== 'all') f.priority = filterPriority as FaultPriority
    if (filterStatus !== 'all') f.status = filterStatus as FaultStatus
    return f
  }, [filterAppliance, filterPriority, filterStatus])

  const { data: faults, isLoading: faultsLoading } = useFaultRequests(queryFilters)
  const { data: appliances, isLoading: appliancesLoading } = useAppliances()

  const isLoading = faultsLoading || appliancesLoading

  // Appliance ID -> call_sign map
  const applianceMap = useMemo(
    () =>
      (appliances ?? []).reduce<Record<string, string>>((acc, ap) => {
        acc[ap.appliance_id] = ap.call_sign
        return acc
      }, {}),
    [appliances]
  )

  // call_sign -> appliance_id reverse map
  const callSignToId = useMemo(
    () =>
      (appliances ?? []).reduce<Record<string, string>>((acc, ap) => {
        acc[ap.call_sign] = ap.appliance_id
        return acc
      }, {}),
    [appliances]
  )

  // Client-side filter by appliance call_sign and sort
  const processed = useMemo(() => {
    let list = faults ?? []

    // Filter by appliance
    if (filterAppliance !== 'all') {
      const targetId = callSignToId[filterAppliance]
      if (targetId) {
        list = list.filter((f) => f.appliance_id === targetId)
      }
    }

    // Sort
    const sorted = [...list].sort((a, b) => {
      if (sortField === 'date') {
        const diff = new Date(a.reported_at).getTime() - new Date(b.reported_at).getTime()
        return sortDir === 'asc' ? diff : -diff
      }
      const diff = priorityOrder[a.priority] - priorityOrder[b.priority]
      return sortDir === 'asc' ? diff : -diff
    })

    return sorted
  }, [faults, filterAppliance, callSignToId, sortField, sortDir])

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Fault Requests
      </h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div>
          <label
            className="block text-xs font-medium mb-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            Appliance
          </label>
          <Select
            value={filterAppliance}
            onValueChange={(v) => setFilterAppliance(v as string)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Appliances" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Appliances</SelectItem>
              {(appliances ?? []).map((ap) => (
                <SelectItem key={ap.appliance_id} value={ap.call_sign}>
                  {ap.call_sign}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label
            className="block text-xs font-medium mb-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            Priority
          </label>
          <Select
            value={filterPriority}
            onValueChange={(v) => setFilterPriority(v as string)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label
            className="block text-xs font-medium mb-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            Status
          </label>
          <Select
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as string)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-12 rounded-lg"
              style={{ background: 'var(--border-subtle)' }}
            />
          ))}
        </div>
      ) : processed.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
          No fault requests match your filters.
        </p>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Appliance</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort('priority')}
                    className="inline-flex items-center gap-1 hover:opacity-80"
                  >
                    Priority
                    {sortField === 'priority' && (
                      <span className="text-xs">{sortDir === 'asc' ? '\u2191' : '\u2193'}</span>
                    )}
                  </button>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort('date')}
                    className="inline-flex items-center gap-1 hover:opacity-80"
                  >
                    Date Reported
                    {sortField === 'date' && (
                      <span className="text-xs">{sortDir === 'asc' ? '\u2191' : '\u2193'}</span>
                    )}
                  </button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processed.map((fault) => (
                <TableRow key={fault.id}>
                  <TableCell
                    className="font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {applianceMap[fault.appliance_id] ?? fault.appliance_id}
                  </TableCell>
                  <TableCell
                    className="max-w-xs truncate"
                    style={{ color: 'var(--text-secondary)' }}
                    title={fault.description}
                  >
                    {fault.description}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`${priorityBadgeClass(fault.priority)} text-xs px-2 py-0.5 rounded font-medium capitalize`}
                    >
                      {fault.priority}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`${statusBadgeClass(fault.status)} text-xs px-2 py-0.5 rounded font-medium`}
                    >
                      {statusLabel(fault.status)}
                    </span>
                  </TableCell>
                  <TableCell style={{ color: 'var(--text-muted)' }}>
                    {new Date(fault.reported_at).toLocaleDateString('en-AU', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
    </PageTransition>
  )
}
