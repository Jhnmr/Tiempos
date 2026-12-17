import { describe, expect, it } from 'vitest'
import { cycleState, formatDuration, formatShort, parseDuration, shiftFor } from './time'
import { DEFAULT_SETTINGS, EMPTY_STATE, reducer } from './store'
import { summarize } from './stats'
import { downtimesCsv } from './csv'
import { demoState } from './demo'

const at = (h: number, m = 0) => new Date(2026, 11, 17, h, m).getTime()

describe('formato de tiempos', () => {
  it('da horas, minutos y segundos', () => {
    expect(formatDuration(3_723_000)).toBe('01:02:03')
    expect(formatDuration(-5)).toBe('00:00:00')
    expect(formatShort(125 * 60_000)).toBe('2 h 05 min')
    expect(formatShort(45_000)).toBe('45 s')
  })

  it('lee duraciones escritas a mano', () => {
    expect(parseDuration('00:15:00')).toBe(900)
    expect(parseDuration('15:00')).toBe(900)
    expect(parseDuration('90')).toBe(90)
    expect(parseDuration('00:00:00')).toBeNull()
    expect(parseDuration('1:75:00')).toBeNull()
    expect(parseDuration('abc')).toBeNull()
  })
})

describe('turnos', () => {
  const shifts = DEFAULT_SETTINGS.shifts
  it('ubica cada hora en su turno, incluido el que cruza la medianoche', () => {
    expect(shiftFor(new Date(at(6)), shifts)).toBe('Turno A')
    expect(shiftFor(new Date(at(13, 59)), shifts)).toBe('Turno A')
    expect(shiftFor(new Date(at(14)), shifts)).toBe('Turno B')
    expect(shiftFor(new Date(at(23, 30)), shifts)).toBe('Turno C')
    expect(shiftFor(new Date(at(3)), shifts)).toBe('Turno C')
  })
  it('devuelve null fuera de turno', () => {
    expect(shiftFor(new Date(at(5)), [{ name: 'A', start: '06:00', end: '14:00' }])).toBeNull()
  })
})

describe('jornada', () => {
  it('cuenta ciclos solo con el tiempo productivo y registra el paro', () => {
    let s = reducer(EMPTY_STATE, { type: 'start', product: 'P', line: 'L1', cycleSeconds: 600, now: at(8) })
    s = reducer(s, { type: 'pause', reason: 'Almuerzo', now: at(8, 25) })
    // En pausa no avanza el ciclo
    expect(cycleState(s.active!, at(9)).completed).toBe(2)
    s = reducer(s, { type: 'resume', now: at(9) })
    expect(s.downtimes).toHaveLength(1)
    expect(s.downtimes[0].end - s.downtimes[0].start).toBe(35 * 60_000)

    const state = cycleState(s.active!, at(9, 10))
    expect(state.completed).toBe(3)
    expect(state.remainingMs).toBe(5 * 60_000)

    s = reducer(s, { type: 'finish', now: at(9, 10) })
    expect(s.active).toBeNull()
    expect(s.sessions[0]).toMatchObject({ cycles: 3, productiveMs: 35 * 60_000, shift: 'Turno A' })
  })

  it('cierra el paro abierto al finalizar', () => {
    let s = reducer(EMPTY_STATE, { type: 'start', product: 'P', line: 'L1', cycleSeconds: 600, now: at(15) })
    s = reducer(s, { type: 'pause', reason: 'Otro', note: '  Sin energía ', now: at(15, 30) })
    s = reducer(s, { type: 'finish', now: at(16) })
    expect(s.downtimes[0]).toMatchObject({ reason: 'Otro', note: 'Sin energía', shift: 'Turno B' })
  })
})

describe('resumen y exportación', () => {
  it('calcula disponibilidad y ordena motivos', () => {
    let s = reducer(EMPTY_STATE, { type: 'start', product: 'P', line: 'L1', cycleSeconds: 600, now: at(8) })
    s = reducer(s, { type: 'pause', reason: 'A', now: at(8, 30) })
    s = reducer(s, { type: 'resume', now: at(9) })
    s = reducer(s, { type: 'pause', reason: 'B', now: at(10) })
    s = reducer(s, { type: 'resume', now: at(10, 10) })
    s = reducer(s, { type: 'finish', now: at(10, 40) })
    const sum = summarize(s, at(0), 7, at(12))
    expect(sum.workedMs).toBe(120 * 60_000)
    expect(sum.downtimeMs).toBe(40 * 60_000)
    expect(sum.availability).toBeCloseTo(0.75)
    expect(sum.byReason.map((r) => r.reason)).toEqual(['A', 'B'])
    expect(sum.byDay.at(-1)!.downtimeMs).toBe(40 * 60_000)
  })

  it('exporta CSV con encabezados y comillas', () => {
    let s = reducer(EMPTY_STATE, { type: 'start', product: 'P', line: 'L1', cycleSeconds: 600, now: at(8) })
    s = reducer(s, { type: 'pause', reason: 'Otro', note: 'Falla, "grave"', now: at(8, 30) })
    s = reducer(s, { type: 'resume', now: at(8, 45) })
    const csv = downtimesCsv(s).split('\n')
    expect(csv[0]).toBe('\uFEFFFecha,Inicio,Fin,Duración,Motivo,Nota,Producto,Línea,Turno')
    expect(csv[1]).toContain('00:15:00,Otro,"Falla, ""grave"""')
  })

  it('genera datos de ejemplo coherentes', () => {
    const demo = demoState(at(23))
    expect(demo.sessions.length).toBeGreaterThan(10)
    for (const d of demo.downtimes) expect(d.end).toBeGreaterThan(d.start)
    expect(summarize(demo, at(0) - 6 * 86_400_000, 7, at(23)).availability).toBeGreaterThan(0.6)
  })
})
