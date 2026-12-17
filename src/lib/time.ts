import type { ActiveSession, Shift } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

/** 3723000 → "01:02:03" */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

/** Versión corta para tarjetas: "2 h 05 min", "12 min", "45 s" */
export function formatShort(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  if (h > 0) return `${h} h ${pad(m)} min`
  if (m > 0) return `${m} min`
  return `${total} s`
}

/** "01:30:00" o "90:00" → segundos. Devuelve null si el texto no es válido. */
export function parseDuration(text: string): number | null {
  const parts = text.trim().split(':').map((p) => p.trim())
  if (parts.length < 1 || parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return null
  const nums = parts.map(Number)
  while (nums.length < 3) nums.unshift(0)
  const [h, m, s] = nums
  if (m > 59 && parts.length === 3) return null
  if (s > 59 && parts.length > 1) return null
  const total = h * 3600 + m * 60 + s
  return total > 0 ? total : null
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Nombre del turno al que pertenece una hora, o null si cae fuera de todos. */
export function shiftFor(date: Date, shifts: Shift[]): string | null {
  const now = date.getHours() * 60 + date.getMinutes()
  for (const shift of shifts) {
    const start = toMinutes(shift.start)
    const end = toMinutes(shift.end)
    const inside = start <= end ? now >= start && now < end : now >= start || now < end
    if (inside) return shift.name
  }
  return null
}

/** Tiempo productivo de la jornada en curso hasta `now`. */
export function productiveMs(session: ActiveSession, now: number): number {
  return session.productiveMs + (session.resumedAt === null ? 0 : now - session.resumedAt)
}

/** Ciclos completados y estado del ciclo actual. */
export function cycleState(session: ActiveSession, now: number) {
  const cycleMs = session.cycleSeconds * 1000
  const worked = productiveMs(session, now)
  const completed = Math.floor(worked / cycleMs)
  const elapsedInCycle = worked - completed * cycleMs
  return {
    completed,
    remainingMs: cycleMs - elapsedInCycle,
    progress: elapsedInCycle / cycleMs,
  }
}

export function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export const DAY_MS = 24 * 60 * 60 * 1000
