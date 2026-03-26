'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()

  // Use resolvedTheme (undefined on server) to avoid hydration mismatch
  if (!resolvedTheme) return <div className="w-9 h-9" suppressHydrationWarning />

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className="cursor-pointer"
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="h-5 w-5" style={{ color: 'var(--accent-amber)' }} />
      ) : (
        <Moon className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} />
      )}
    </Button>
  )
}
