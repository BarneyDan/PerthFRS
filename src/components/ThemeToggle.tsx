'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) return <div className="w-9 h-9" /> // placeholder to avoid layout shift

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className="cursor-pointer"
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5" style={{ color: 'var(--accent-amber)' }} />
      ) : (
        <Moon className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} />
      )}
    </Button>
  )
}
