"use client"

/**
 * Small SVG Santa hat positioned absolutely over the navbar logo.
 * Does not modify any logo image asset.
 */
export default function SantaHat() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 32"
      className="pointer-events-none select-none absolute -top-3 -right-2 w-6 h-5 sm:w-7 sm:h-6 rotate-12 drop-shadow-md z-10"
      fill="none"
    >
      {/* Red hat body */}
      <path
        d="M7 22 C8 11, 17 4, 29 7 C25 12, 27 18, 28 22 Z"
        fill="#dc2626"
        stroke="#991b1b"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* White fur trim */}
      <rect
        x="4"
        y="20"
        width="26"
        height="6"
        rx="3"
        fill="#f8fafc"
        stroke="#e2e8f0"
        strokeWidth="0.75"
      />
      {/* Pom-pom */}
      <circle
        cx="31"
        cy="8"
        r="3.5"
        fill="#f8fafc"
        stroke="#e2e8f0"
        strokeWidth="0.75"
      />
    </svg>
  )
}
