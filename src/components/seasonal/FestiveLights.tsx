"use client"

const BULBS = [
  { color: "#fbbf24", delay: "0s" },
  { color: "#34d399", delay: "0.4s" },
  { color: "#fef3c7", delay: "0.8s" },
  { color: "#f59e0b", delay: "1.2s" },
  { color: "#ef4444", delay: "1.6s" },
  { color: "#6ee7b7", delay: "2.0s" },
]

/**
 * Tasteful twinkling string lights garland along the top edge of the navbar.
 * Pure CSS animation, pointer-events-none, zero layout shift.
 */
export default function FestiveLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute top-0 left-0 right-0 h-5 overflow-hidden z-20"
    >
      {/* Subtle dark green wire */}
      <svg
        className="w-full h-3 text-emerald-800/60"
        viewBox="0 0 1200 16"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 2 Q 75 12 150 2 T 300 2 T 450 2 T 600 2 T 750 2 T 900 2 T 1050 2 T 1200 2"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      {/* Evenly spaced warm bulbs */}
      <div className="absolute top-0 left-0 right-0 flex justify-around px-2">
        {Array.from({ length: 18 }).map((_, idx) => {
          const bulb = BULBS[idx % BULBS.length]
          return (
            <span
              key={idx}
              className={`seasonal-bulb flex flex-col items-center ${
                idx >= 10 ? "hidden sm:flex" : "flex"
              }`}
              style={{
                animationDelay: bulb.delay,
              }}
            >
              <span className="w-1 h-1 bg-emerald-900 rounded-t-xs" />
              <span
                className="w-2 h-2.5 rounded-full"
                style={{
                  backgroundColor: bulb.color,
                  boxShadow: `0 0 8px ${bulb.color}`,
                }}
              />
            </span>
          )
        })}
      </div>
    </div>
  )
}
