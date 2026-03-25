'use client'

import { useState, useCallback, type ReactNode } from 'react'
import { ResponsiveGridLayout, useContainerWidth, type Layout, type ResponsiveLayouts } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'

const LAYOUT_STORAGE_KEY = 'pfrs_dashboard_layout'

// Default layout: Priority layout with crew position as hero
const DEFAULT_LAYOUT: Layout = [
  { i: 'crew',     x: 0, y: 0, w: 6, h: 2, minW: 4, minH: 2 },
  { i: 'weather',  x: 6, y: 0, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'faults',   x: 9, y: 0, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'orders',   x: 6, y: 1, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'handover', x: 9, y: 1, w: 3, h: 1, minW: 2, minH: 1 },
  { i: 'calendar', x: 0, y: 2, w: 4, h: 1, minW: 3, minH: 1 },
  { i: 'works',    x: 4, y: 2, w: 4, h: 1, minW: 2, minH: 1 },
]

function loadLayouts(): ResponsiveLayouts<string> {
  if (typeof window === 'undefined') return { lg: DEFAULT_LAYOUT }
  try {
    const saved = localStorage.getItem(LAYOUT_STORAGE_KEY)
    return saved ? JSON.parse(saved) : { lg: DEFAULT_LAYOUT }
  } catch {
    return { lg: DEFAULT_LAYOUT }
  }
}

interface DashboardGridProps {
  children: ReactNode[]
}

export function DashboardGrid({ children }: DashboardGridProps) {
  const [layouts, setLayouts] = useState<ResponsiveLayouts<string>>(loadLayouts)
  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1280 })

  const onLayoutChange = useCallback(
    (_layout: Layout, newLayouts: ResponsiveLayouts<string>) => {
      setLayouts(newLayouts)
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayouts))
    },
    []
  )

  return (
    <div ref={containerRef}>
      {mounted && (
        <ResponsiveGridLayout
          className="react-grid-layout"
          layouts={layouts}
          width={width}
          breakpoints={{ lg: 1200, md: 996, sm: 768 }}
          cols={{ lg: 12, md: 12, sm: 6 }}
          rowHeight={200}
          margin={[16, 16]}
          containerPadding={[24, 24]}
          onLayoutChange={onLayoutChange}
          dragConfig={{ handle: '.widget-title' }}
        >
          {children}
        </ResponsiveGridLayout>
      )}
    </div>
  )
}
