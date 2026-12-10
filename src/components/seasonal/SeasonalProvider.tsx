"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import dynamic from "next/dynamic"
import {
  isSeasonalActive,
  SEASONAL_CONFIG,
  type SeasonalEffectsConfig,
  type SeasonalThemeId,
} from "@/config/seasonal"

const SnowCanvas = dynamic(() => import("./SnowCanvas"), { ssr: false })
const GreetingRibbon = dynamic(() => import("./GreetingRibbon"), { ssr: false })
const SnowToggle = dynamic(() => import("./SnowToggle"), { ssr: false })

const SNOW_STORAGE_KEY = "udawalawe_seasonal_snow_enabled_v1"

interface SeasonalContextValue {
  active: boolean
  theme: SeasonalThemeId
  effects: SeasonalEffectsConfig
  snowEnabled: boolean
  toggleSnow: () => void
}

const DEFAULT_CONTEXT: SeasonalContextValue = {
  active: false,
  theme: SEASONAL_CONFIG.theme,
  effects: SEASONAL_CONFIG.effects,
  snowEnabled: false,
  toggleSnow: () => {},
}

const SeasonalContext = createContext<SeasonalContextValue>(DEFAULT_CONTEXT)

export function useSeasonal(): SeasonalContextValue {
  return useContext(SeasonalContext)
}

export default function SeasonalProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [active, setActive] = useState(false)
  const [snowReady, setSnowReady] = useState(false)
  const [snowEnabled, setSnowEnabled] = useState(true)

  useEffect(() => {
    const shouldActivate = isSeasonalActive({ mounted: true })
    if (!shouldActivate) {
      setActive(false)
      return
    }

    setActive(true)

    try {
      const savedSnow = window.localStorage.getItem(SNOW_STORAGE_KEY)
      if (savedSnow === "0") {
        setSnowEnabled(false)
      } else if (savedSnow === "1") {
        setSnowEnabled(true)
      }
    } catch {
      // Ignore storage errors
    }

    // Apply dataset attributes for pure-CSS festive accents (snow-cap edges, CTA sparkle)
    const root = document.documentElement
    root.dataset.seasonal = SEASONAL_CONFIG.theme
    if (SEASONAL_CONFIG.effects.sparkles) {
      root.dataset.seasonalSparkles = "true"
    }

    // Defer snow canvas mount until idle or first interaction so LCP/INP are unaffected
    let settled = false
    const markReady = () => {
      if (settled) return
      settled = true
      setSnowReady(true)
      window.removeEventListener("pointerdown", markReady)
      window.removeEventListener("keydown", markReady)
      window.removeEventListener("scroll", markReady)
    }

    window.addEventListener("pointerdown", markReady, { once: true, passive: true })
    window.addEventListener("keydown", markReady, { once: true, passive: true })
    window.addEventListener("scroll", markReady, { once: true, passive: true })

    let idleHandle: number | undefined
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(markReady, { timeout: 1200 })
    } else {
      timeoutHandle = setTimeout(markReady, 800)
    }

    return () => {
      delete root.dataset.seasonal
      delete root.dataset.seasonalSparkles
      window.removeEventListener("pointerdown", markReady)
      window.removeEventListener("keydown", markReady)
      window.removeEventListener("scroll", markReady)
      if (idleHandle !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle)
      }
      if (timeoutHandle !== undefined) {
        clearTimeout(timeoutHandle)
      }
    }
  }, [])

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(SNOW_STORAGE_KEY, next ? "1" : "0")
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }, [])

  const value = useMemo<SeasonalContextValue>(
    () => ({
      active,
      theme: SEASONAL_CONFIG.theme,
      effects: SEASONAL_CONFIG.effects,
      snowEnabled,
      toggleSnow,
    }),
    [active, snowEnabled, toggleSnow]
  )

  return (
    <SeasonalContext.Provider value={value}>
      {children}
      {active && (
        <>
          {SEASONAL_CONFIG.effects.greetingBanner && <GreetingRibbon />}
          {SEASONAL_CONFIG.effects.snow && snowReady && snowEnabled && (
            <SnowCanvas intensity={SEASONAL_CONFIG.intensity} />
          )}
          {SEASONAL_CONFIG.effects.snow && (
            <SnowToggle snowEnabled={snowEnabled} onToggle={toggleSnow} />
          )}
        </>
      )}
    </SeasonalContext.Provider>
  )
}
