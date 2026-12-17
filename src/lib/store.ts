import type { AppState, Settings } from './types'
import { cycleState, productiveMs, shiftFor } from './time'

export const DEFAULT_SETTINGS: Settings = {
  products: [
    { name: 'Producto A', lines: ['Línea 1', 'Línea 2'] },
    { name: 'Producto B', lines: ['Línea 3', 'Línea 4'] },
    { name: 'Producto C', lines: ['Línea 5'] },
  ],
  reasons: [
    'Desayuno',
    'Almuerzo',
    'Reunión de equipo',
    'Pausa activa',
    'Paro por falla de equipo',
    'Falta de material',
    'Falla del sistema',
    'Falla de internet',
    'Limpieza no programada',
    'Reunión con supervisor',
    'Cambio de modelo',
    'Entrenamiento',
    'Ausentismo',
    'Otro',
  ],
  shifts: [
    { name: 'Turno A', start: '06:00', end: '14:00' },
    { name: 'Turno B', start: '14:00', end: '22:00' },
    { name: 'Turno C', start: '22:00', end: '06:00' },
  ],
  defaultCycleSeconds: 15 * 60,
}

export const EMPTY_STATE: AppState = {
  settings: DEFAULT_SETTINGS,
  active: null,
  sessions: [],
  downtimes: [],
}

export type Action =
  | { type: 'start'; product: string; line: string; cycleSeconds: number; now: number }
  | { type: 'pause'; reason: string; note?: string; now: number }
  | { type: 'resume'; now: number }
  | { type: 'finish'; now: number }
  | { type: 'cancel' }
  | { type: 'settings'; settings: Settings }
  | { type: 'deleteDowntime'; id: string }
  | { type: 'replace'; state: AppState }

const OUT_OF_SHIFT = 'Fuera de turno'

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

export function reducer(state: AppState, action: Action): AppState {
  const { active } = state
  switch (action.type) {
    case 'start': {
      if (active) return state
      return {
        ...state,
        active: {
          id: newId(),
          product: action.product,
          line: action.line,
          cycleSeconds: action.cycleSeconds,
          startedAt: action.now,
          productiveMs: 0,
          resumedAt: action.now,
          pause: null,
        },
      }
    }
    case 'pause': {
      if (!active || active.pause) return state
      return {
        ...state,
        active: {
          ...active,
          productiveMs: productiveMs(active, action.now),
          resumedAt: null,
          pause: { reason: action.reason, note: action.note?.trim() || undefined, startedAt: action.now },
        },
      }
    }
    case 'resume': {
      if (!active || !active.pause) return state
      return {
        ...state,
        active: { ...active, resumedAt: action.now, pause: null },
        downtimes: [...state.downtimes, closePause(state, action.now)],
      }
    }
    case 'finish': {
      if (!active) return state
      const downtimes = active.pause ? [...state.downtimes, closePause(state, action.now)] : state.downtimes
      const worked = productiveMs(active, action.now)
      return {
        ...state,
        active: null,
        downtimes,
        sessions: [
          ...state.sessions,
          {
            id: active.id,
            product: active.product,
            line: active.line,
            cycleSeconds: active.cycleSeconds,
            start: active.startedAt,
            end: action.now,
            productiveMs: worked,
            cycles: cycleState(active, action.now).completed,
            shift: shiftFor(new Date(active.startedAt), state.settings.shifts) ?? OUT_OF_SHIFT,
          },
        ],
      }
    }
    case 'cancel':
      return { ...state, active: null }
    case 'settings':
      return { ...state, settings: action.settings }
    case 'deleteDowntime':
      return { ...state, downtimes: state.downtimes.filter((d) => d.id !== action.id) }
    case 'replace':
      return action.state
  }
}

function closePause(state: AppState, now: number) {
  const active = state.active!
  const pause = active.pause!
  return {
    id: newId(),
    sessionId: active.id,
    product: active.product,
    line: active.line,
    reason: pause.reason,
    note: pause.note,
    start: pause.startedAt,
    end: now,
    shift: shiftFor(new Date(pause.startedAt), state.settings.shifts) ?? OUT_OF_SHIFT,
  }
}

const STORAGE_KEY = 'tiempos:v2'

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      active: parsed.active ?? null,
      sessions: parsed.sessions ?? [],
      downtimes: parsed.downtimes ?? [],
    }
  } catch {
    return EMPTY_STATE
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Almacenamiento lleno o bloqueado: la app sigue funcionando en memoria.
  }
}
