import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface WidgetCardProps {
  title: string
  href: string
  children: ReactNode
  className?: string
  animationDelay?: number
}

export function WidgetCard({ title, href, children, className = '', animationDelay = 0 }: WidgetCardProps) {
  return (
    <div
      className={`glass-card widget-animate h-full flex flex-col overflow-hidden ${className}`}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="widget-title">{title}</h2>
        <span
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-[var(--border-subtle)]"
          aria-hidden="true"
        >
          <ArrowUpRight className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
        </span>
      </div>
      <div className="flex-1 px-4 pb-4 overflow-auto data-fade">
        {children}
      </div>
      {/* Clickable overlay to full page */}
      <Link href={href} className="absolute inset-0 z-10" aria-label={`Open ${title}`}>
        <span className="sr-only">Open {title}</span>
      </Link>
    </div>
  )
}
