import { cn } from './utils'
import { describe, it, expect } from 'vitest'

describe('utils: cn', () => {
  it('merges tailwind classes correctly', () => {
    expect(cn('bg-red-500', 'text-white')).toBe('bg-red-500 text-white')
    expect(cn('px-2 py-1', { 'bg-blue-500': true, 'bg-red-500': false })).toBe('px-2 py-1 bg-blue-500')
  })

  it('handles conflicting classes via tailwind-merge', () => {
    // text-sm should be overridden by text-lg
    expect(cn('text-sm', 'text-lg')).toBe('text-lg')
    // px-2 should be overridden by p-4 (depending on twMerge rules, usually it resolves properly)
    expect(cn('px-2', 'p-4')).toBe('p-4')
  })
})
