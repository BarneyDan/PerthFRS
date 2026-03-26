'use client'

import { useState, useMemo } from 'react'
import { useWorksRequests } from '@/lib/queries/use-works'
import type { WorksStatus, WorksPriority } from '@/lib/data/types'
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

function statusBadgeClass(status: WorksStatus): string {
  switch (status) {
    case 'new':
      return 'badge-new'
    case 'in_progress':
      return 'badge-in-progress'
    case 'completed':
      return 'badge-completed'
  }
}

function statusLabel(status: WorksStatus): string {
  switch (status) {
    case 'new':
      return 'New'
    case 'in_progress':
      return 'In Progress'
    case 'completed':
      return 'Completed'
  }
}

function priorityBadgeClass(priority: WorksPriority): string {
  switch (priority) {
    case 'high':
      return 'badge-urgent'
    case 'medium':
      return 'badge-standard'
    case 'low':
      return 'badge-low'
  }
}

export function WorksFullPage() {
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')

  const queryFilters = useMemo(() => {
    const f: { status?: WorksStatus; priority?: WorksPriority } = {}
    if (filterStatus !== 'all') f.status = filterStatus as WorksStatus
    if (filterPriority !== 'all') f.priority = filterPriority as WorksPriority
    return Object.keys(f).length > 0 ? f : undefined
  }, [filterStatus, filterPriority])

  const { data: requests, isLoading } = useWorksRequests(queryFilters)

  const sorted = useMemo(
    () =>
      [...(requests ?? [])].sort(
        (a, b) =>
          new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
      ),
    [requests]
  )

  return (
    <PageTransition>
    <div className="p-6 max-w-7xl mx-auto">
      <BackToDashboard />
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}
      >
        Works Requests
      </h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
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
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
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
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-12 rounded-lg"
              style={{ background: 'var(--border-subtle)' }}
            />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
          No works requests match your filters.
        </p>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Date Submitted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((req) => (
                <TableRow key={req.id}>
                  <TableCell
                    className="font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {req.title}
                  </TableCell>
                  <TableCell
                    className="max-w-xs truncate"
                    style={{ color: 'var(--text-secondary)' }}
                    title={req.description}
                  >
                    {req.description.length > 80
                      ? `${req.description.slice(0, 80)}\u2026`
                      : req.description}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`${statusBadgeClass(req.status)} text-xs px-2 py-0.5 rounded font-medium`}
                    >
                      {statusLabel(req.status)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`${priorityBadgeClass(req.priority)} text-xs px-2 py-0.5 rounded font-medium capitalize`}
                    >
                      {req.priority}
                    </span>
                  </TableCell>
                  <TableCell style={{ color: 'var(--text-muted)' }}>
                    {new Date(req.submitted_at).toLocaleDateString('en-AU', {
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
