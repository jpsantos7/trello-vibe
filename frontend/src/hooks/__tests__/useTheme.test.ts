import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTheme } from '../useTheme'

const STORAGE_KEY = 'theme-preference'

describe('useTheme', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    // Reset document.documentElement attribute
    document.documentElement.removeAttribute('data-theme')
  })

  it('initializes with system theme when no preference stored', () => {
    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe('system')
  })

  it('initializes with stored theme preference', () => {
    localStorage.setItem(STORAGE_KEY, 'dark')

    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe('dark')
  })

  it('sets light theme', () => {
    const { result } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('light')
    })

    expect(result.current.theme).toBe('light')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light')
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
  })

  it('sets dark theme', () => {
    const { result } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('dark')
    })

    expect(result.current.theme).toBe('dark')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('sets system theme', () => {
    const { result } = renderHook(() => useTheme())

    // First set to light
    act(() => {
      result.current.setTheme('light')
    })

    // Then set to system
    act(() => {
      result.current.setTheme('system')
    })

    expect(result.current.theme).toBe('system')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('system')
  })

  it('persists theme across re-renders', () => {
    const { result, rerender } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('dark')
    })

    rerender()

    expect(result.current.theme).toBe('dark')
  })

  it('handles invalid stored theme gracefully', () => {
    localStorage.setItem(STORAGE_KEY, 'invalid-theme')

    const { result } = renderHook(() => useTheme())

    // Should fall back to system
    expect(result.current.theme).toBe('system')
  })
})
