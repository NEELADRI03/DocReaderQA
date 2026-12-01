// Runs before every test file (vite.config.ts: test.setupFiles)
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  // Each test starts logged out
  localStorage.clear()
})

afterEach(() => {
  // Unmount what the test rendered and put the real fetch back
  cleanup()
  vi.unstubAllGlobals()
})
