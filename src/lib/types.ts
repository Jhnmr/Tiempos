export interface Product {
  name: string
  lines: string[]
}

export interface Shift {
  name: string
  /** Hora de inicio, "HH:MM" */
  start: string
  /** Hora de fin, "HH:MM". Si es menor que el inicio, el turno cruza la medianoche. */
  end: string
}

export interface Settings {
  products: Product[]
  reasons: string[]
  shifts: Shift[]
  /** Duración del ciclo por defecto, en segundos */
  defaultCycleSeconds: number
}

export interface Pause {
  reason: string
  note?: string
  startedAt: number
}

/** Jornada en curso */
export interface ActiveSession {
  id: string
  product: string
  line: string
  cycleSeconds: number
  startedAt: number
  /** Tiempo productivo acumulado hasta la última reanudación, en ms */
  productiveMs: number
  /** Momento de la última reanudación; null si está en pausa */
  resumedAt: number | null
  pause: Pause | null
}

/** Jornada terminada */
export interface SessionRecord {
  id: string
  product: string
  line: string
  cycleSeconds: number
  start: number
  end: number
  productiveMs: number
  cycles: number
  shift: string
}

export interface DowntimeEvent {
  id: string
  sessionId: string
  product: string
  line: string
  reason: string
  note?: string
  start: number
  end: number
  shift: string
}

export interface AppState {
  settings: Settings
  active: ActiveSession | null
  sessions: SessionRecord[]
  downtimes: DowntimeEvent[]
}
