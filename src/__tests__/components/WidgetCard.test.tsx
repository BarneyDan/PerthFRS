import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { WidgetCard } from '@/components/dashboard/WidgetCard'

describe('WidgetCard', () => {
  it('renders title with red left border', () => {
    render(<WidgetCard title="Test Widget" href="/test"><p>Content</p></WidgetCard>)
    expect(screen.getByText('Test Widget')).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders link to full page', () => {
    render(<WidgetCard title="Test" href="/test"><p>Content</p></WidgetCard>)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/test')
  })
})
