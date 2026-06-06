import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useCountUp } from './use-count-up'

describe('useCountUp hook', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => window.setTimeout(() => cb(Date.now()), 16) as unknown as number)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('starts at initial value', () => {
    const { result } = renderHook(() => useCountUp({ start: 0, end: 100, enabled: false }))
    expect(result.current).toBe(0)
  })

  it('animates to end value', () => {
    const { result } = renderHook(() => useCountUp({ start: 0, end: 100, duration: 1, enabled: true }))
    
    // Fast-forward 1 second
    act(() => {
      vi.advanceTimersByTime(1100)
    })
    
    expect(result.current).toBe(100)
  })
})
