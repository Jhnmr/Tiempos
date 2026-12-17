import type { ReactNode } from 'react'

/** Anillo de progreso del ciclo. `progress` va de 0 a 1. */
export default function Ring({ progress, size, paused = false, children }: { progress: number; size: number; paused?: boolean; children: ReactNode }) {
  const stroke = 14
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c * (1 - Math.min(1, Math.max(0, progress)))
  return (
    <div className="relative" style={{ width: size, height: size, maxWidth: '80vw', maxHeight: '80vw' }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={paused ? '#f59e0b' : '#818cf8'} />
            <stop offset="1" stopColor={paused ? '#fbbf24' : '#22d3ee'} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1c2642" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 250ms linear', filter: 'drop-shadow(0 0 12px rgba(99,102,241,.35))' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}
