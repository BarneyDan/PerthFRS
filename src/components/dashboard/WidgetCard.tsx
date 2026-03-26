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
      className={`glass-card widget-animate h-full flex flex-col ${className}`}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      {/* Title bar — sits ABOVE the link overlay so it can be dragged */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3 relative z-20 cursor-grab active:cursor-grabbing">
        <h2 className="widget-title">{title}</h2>
        <Link
          href={href}
          className="opacity-0 group-hover:opacity-100 transition-all duration-300 p-1.5 rounded-full"
          style={{ background: 'var(--accent-red-soft)' }}
          aria-label={`Open ${title}`}
        >
          <ArrowUpRight className="h-3.5 w-3.5" style={{ color: 'var(--accent-red)' }} />
        </Link>
      </div>
      {/* Content area — clickable via overlay link */}
      <div className="flex-1 px-5 pb-4 overflow-auto data-fade relative">
        {children}
        <Link href={href} className="absolute inset-0 z-10" aria-label={`Open ${title}`} tabIndex={-1}>
          <span className="sr-only">Open {title}</span>
        </Link>
      </div>
    </div>
  )
}
