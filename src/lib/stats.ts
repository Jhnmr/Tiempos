import type { AppState } from './types'
import { DAY_MS, startOfDay } from './time'

export interface Summary {
  workedMs: number
  downtimeMs: number
  availability: number
  cycles: number
  sessions: number
  stops: number
  byReason: { reason: string; ms: number; count: number }[]
  byDay: { day: number; productiveMs: number; downtimeMs: number }[]
}

/**
 * Resume las jornadas terminadas y paros desde `from` (incluido).
 * Disponibilidad = tiempo productivo / (productivo + inactivo).
 */
export function summarize(state: AppState, from: number, days: number, now: number): Summary {
  const sessions = state.sessions.filter((s) => s.start >= from)
  const downtimes = state.downtimes.filter((d) => d.start >= from)

  const workedMs = sessions.reduce((acc, s) => acc + s.productiveMs, 0)
  const downtimeMs = downtimes.reduce((acc, d) => acc + (d.end - d.start), 0)
  const total = workedMs + downtimeMs

  const reasons = new Map<string, { ms: number; count: number }>()
  for (const d of downtimes) {
    const r = reasons.get(d.reason) ?? { ms: 0, count: 0 }
    r.ms += d.end - d.start
    r.count += 1
    reasons.set(d.reason, r)
  }

  const firstDay = startOfDay(now) - (days - 1) * DAY_MS
  const byDay = Array.from({ length: days }, (_, i) => ({ day: firstDay + i * DAY_MS, productiveMs: 0, downtimeMs: 0 }))
  const slot = (ts: number) => byDay[Math.round((startOfDay(ts) - firstDay) / DAY_MS)]
  for (const s of sessions) {
    const b = slot(s.start)
    if (b) b.productiveMs += s.productiveMs
  }
  for (const d of downtimes) {
    const b = slot(d.start)
    if (b) b.downtimeMs += d.end - d.start
  }

  return {
    workedMs,
    downtimeMs,
    availability: total > 0 ? workedMs / total : 0,
    cycles: sessions.reduce((acc, s) => acc + s.cycles, 0),
    sessions: sessions.length,
    stops: downtimes.length,
    byReason: [...reasons.entries()]
      .map(([reason, v]) => ({ reason, ...v }))
      .sort((a, b) => b.ms - a.ms),
    byDay,
  }
}
