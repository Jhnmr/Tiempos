import type { AppState, DowntimeEvent, SessionRecord } from './types'
import { DAY_MS, shiftFor, startOfDay } from './time'
import { DEFAULT_SETTINGS, newId } from './store'

/** Generador pseudoaleatorio con semilla, para que la demo salga igual cada vez. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

const MIN = 60 * 1000

/** Siete días de jornadas de ejemplo terminando hoy. */
export function demoState(now: number, settings = DEFAULT_SETTINGS): AppState {
  const rand = rng(42)
  const sessions: SessionRecord[] = []
  const downtimes: DowntimeEvent[] = []
  const weighted = [
    ['Desayuno', 15],
    ['Almuerzo', 30],
    ['Reunión de equipo', 15],
    ['Pausa activa', 10],
    ['Paro por falla de equipo', 35],
    ['Falta de material', 25],
    ['Falla del sistema', 20],
    ['Cambio de modelo', 30],
    ['Limpieza no programada', 15],
  ] as const

  for (let d = 6; d >= 0; d--) {
    const day = startOfDay(now) - d * DAY_MS
    for (const [startHour, productIdx] of [
      [6, 0],
      [14, 1],
    ] as const) {
      const product = settings.products[productIdx % settings.products.length]
      const line = product.lines[Math.floor(rand() * product.lines.length)]
      const id = newId()
      const start = day + startHour * 60 * MIN + Math.floor(rand() * 10) * MIN
      const length = (7 * 60 + Math.floor(rand() * 50)) * MIN
      const end = start + length
      if (end > now) continue

      let cursor = start + 60 * MIN
      let stopped = 0
      const stops = 3 + Math.floor(rand() * 4)
      for (let i = 0; i < stops; i++) {
        const [reason, base] = weighted[Math.floor(rand() * weighted.length)]
        const dur = Math.round(base * (0.6 + rand() * 0.8)) * MIN
        cursor += Math.floor(rand() * 70 + 20) * MIN
        if (cursor + dur > end) break
        downtimes.push({
          id: newId(),
          sessionId: id,
          product: product.name,
          line,
          reason,
          start: cursor,
          end: cursor + dur,
          shift: shiftFor(new Date(cursor), settings.shifts) ?? 'Fuera de turno',
        })
        stopped += dur
        cursor += dur
      }
      const productiveMs = length - stopped
      const cycleSeconds = settings.defaultCycleSeconds
      sessions.push({
        id,
        product: product.name,
        line,
        cycleSeconds,
        start,
        end,
        productiveMs,
        cycles: Math.floor(productiveMs / (cycleSeconds * 1000)),
        shift: shiftFor(new Date(start), settings.shifts) ?? 'Fuera de turno',
      })
    }
  }
  return { settings, active: null, sessions, downtimes }
}
