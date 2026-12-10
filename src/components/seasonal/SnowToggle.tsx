"use client"

interface SnowToggleProps {
  snowEnabled: boolean
  onToggle: () => void
}

/**
 * Unobtrusive bottom-left snow toggle button.
 * Positioned away from right-side / inline WhatsApp CTAs, keyboard accessible.
 */
export default function SnowToggle({ snowEnabled, onToggle }: SnowToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={snowEnabled}
      aria-label={snowEnabled ? "Turn snow effect off" : "Turn snow effect on"}
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1f16]/85 hover:bg-[#102d20] backdrop-blur-md border border-emerald-500/35 text-emerald-100 text-xs font-semibold shadow-lg shadow-black/30 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110d]"
    >
      <span aria-hidden="true">❄</span>
      <span>{snowEnabled ? "Snow on" : "Snow off"}</span>
    </button>
  )
}
