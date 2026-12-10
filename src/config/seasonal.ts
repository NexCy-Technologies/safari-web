// To disable the seasonal theme after December, set `enabled: false` or `mode: 'off'` below (or set NEXT_PUBLIC_SEASONAL_MODE=off).

export type SeasonalMode = "auto" | "on" | "off"
export type SeasonalThemeId = "christmas" | "newyear" | "vesak"
export type SeasonalIntensity = "low" | "medium" | "high"

export interface SeasonalDateWindow {
  /** 1-12 (e.g. 12 = December) */
  startMonth: number
  /** 1-31 */
  startDay: number
  /** 1-12 (e.g. 1 = January) */
  endMonth: number
  /** 1-31 */
  endDay: number
}

export interface SeasonalEffectsConfig {
  snow: boolean
  lights: boolean
  hatOnLogo: boolean
  greetingBanner: boolean
  sparkles: boolean
  footerLine: boolean
}

export interface SeasonalConfig {
  enabled: boolean
  mode: SeasonalMode
  theme: SeasonalThemeId
  autoWindow: SeasonalDateWindow
  effects: SeasonalEffectsConfig
  intensity: SeasonalIntensity
}

export const SEASONAL_CONFIG: SeasonalConfig = {
  enabled: true,
  mode: "auto",
  theme: "christmas",
  autoWindow: {
    startMonth: 12,
    startDay: 1,
    endMonth: 1,
    endDay: 6,
  },
  effects: {
    snow: true,
    lights: true,
    hatOnLogo: true,
    greetingBanner: true,
    sparkles: true,
    footerLine: true,
  },
  intensity: "medium",
}

const VALID_MODES = new Set<SeasonalMode>(["auto", "on", "off"])

/**
 * Resolves the active mode, giving `NEXT_PUBLIC_SEASONAL_MODE` precedence over the file config.
 */
export function getEffectiveSeasonalMode(
  config: SeasonalConfig = SEASONAL_CONFIG
): SeasonalMode {
  const envMode = process.env.NEXT_PUBLIC_SEASONAL_MODE?.toLowerCase().trim() as
    | SeasonalMode
    | undefined
  if (envMode && VALID_MODES.has(envMode)) {
    return envMode
  }
  return config.mode
}

/**
 * Checks if `date` falls within the configured `[start, end]` month/day window (handles year wrap-around).
 */
function isWithinDateWindow(date: Date, window: SeasonalDateWindow): boolean {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const current = month * 100 + day
  const start = window.startMonth * 100 + window.startDay
  const end = window.endMonth * 100 + window.endDay

  if (start <= end) {
    return current >= start && current <= end
  }
  // Wraps across year boundary (e.g. Dec 1 -> Jan 6)
  return current >= start || current <= end
}

/**
 * Hydration-safe check for whether the seasonal theme should be active.
 * Always pass `mounted = true` from a client effect when evaluating `'auto'` mode so SSR and initial CSR match.
 */
export function isSeasonalActive(options?: {
  date?: Date
  mounted?: boolean
  config?: SeasonalConfig
}): boolean {
  const config = options?.config ?? SEASONAL_CONFIG
  if (!config.enabled) return false

  const mode = getEffectiveSeasonalMode(config)
  if (mode === "off") return false
  if (mode === "on") return true

  // In 'auto' mode, defer date evaluation until client mount to prevent SSR/CSR timezone mismatches.
  if (options?.mounted === false) return false

  const targetDate = options?.date ?? new Date()
  return isWithinDateWindow(targetDate, config.autoWindow)
}
