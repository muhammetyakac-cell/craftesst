import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ThemeToggle } from './ThemeToggle'
import { useTheme } from 'next-themes'
import { useTranslation } from '@/components/providers/I18nProvider'

vi.mock('next-themes', () => ({
  useTheme: vi.fn(),
}))

vi.mock('@/components/providers/I18nProvider', () => ({
  useTranslation: vi.fn(),
}))

describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.mocked(useTranslation).mockReturnValue({ t: (key: string) => key } as any)
  })

  it('renders correctly', () => {
    vi.mocked(useTheme).mockReturnValue({ theme: 'light', setTheme: vi.fn(), themes: [], systemTheme: 'light' })
    render(<ThemeToggle />)
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
  })

  it('toggles theme when clicked', () => {
    const setThemeMock = vi.fn()
    vi.mocked(useTheme).mockReturnValue({
      theme: 'light',
      setTheme: setThemeMock,
      themes: ['light', 'dark'],
      systemTheme: 'light'
    })

    render(<ThemeToggle />)
    const button = screen.getByRole('button')
    
    fireEvent.click(button)
    expect(setThemeMock).toHaveBeenCalledWith('dark')
  })
})
