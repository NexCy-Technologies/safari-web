"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "udawalawe_seasonal_ribbon_dismissed_v1"

/**
 * Dismissible floating greeting ribbon.
 * Positioned as a fixed overlay so it never pushes content down (0 CLS).
 */
export default function GreetingRibbon() {
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      setDismissed(saved === "1")
    } catch {
      setDismissed(false)
    }
  }, [])

  const handleDismiss = () => {
    setDismissed(true)
    try {
      window.localStorage.setItem(STORAGE_KEY, "1")
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
  }

  if (dismissed) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[66px] sm:top-[76px] left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] pointer-events-none"
    >
      <div className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0b1f16]/90 backdrop-blur-md border border-amber-400/35 text-emerald-50 shadow-lg shadow-black/30 text-[11px] sm:text-xs font-medium whitespace-nowrap">
        <span className="truncate">
          Season&apos;s Greetings from Udawalawe Wild 🐘🎄
        </span>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss seasonal greeting"
          className="ml-0.5 p-1 rounded-full text-emerald-200/80 hover:text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 transition-colors"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
    </div>
  )
}
