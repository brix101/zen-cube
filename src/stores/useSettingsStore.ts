import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ColorTheme = 'dark' | 'light'

export const HOLD_DELAY_RANGE_MS = { min: 100, max: 1000, step: 50 } as const

/** Preferences and state for this device only. Never synced, and never holds solve data. */
export interface DeviceSettings {
  theme: ColorTheme
  isInspectionEnabled: boolean
  /** How long to hold before the timer is ready, in milliseconds. */
  holdDelayMs: number
  isVisualizerOpen: boolean
  /** The session to reopen on the next visit. */
  lastSessionId: string | null
  /** The scramble on screen, so a refresh shows the same one. Matches the cube in your hands, so it is not per session. */
  currentScramble: string | null
}

interface SettingsStore extends DeviceSettings {
  updateSettings: (patch: Partial<DeviceSettings>) => void
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: 'dark',
      isInspectionEnabled: false,
      holdDelayMs: 350,
      isVisualizerOpen: true,
      lastSessionId: null,
      currentScramble: null,
      updateSettings: (patch) => set(patch),
    }),
    { name: 'zen-cube:settings', version: 1 },
  ),
)
