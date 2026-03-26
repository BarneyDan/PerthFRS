'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()

  if (!resolvedTheme) return <div className="w-9 h-9" suppressHydrationWarning />

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className="relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110"
      style={{
        background: resolvedTheme === 'dark'
          ? 'rgba(232, 114, 95, 0.1)'
          : 'rgba(42, 36, 32, 0.05)',
        border: `1px solid ${
          resolvedTheme === 'dark'
            ? 'rgba(232, 114, 95, 0.2)'
            : 'rgba(42, 36, 32, 0.08)'
        }`,
      }}
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
      ) : (
        <Moon className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
      )}
    </button>
  )
}
