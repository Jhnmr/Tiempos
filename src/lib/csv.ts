import type { AppState } from './types'
import { formatDuration } from './time'

const cell = (value: string | number) => {
  const text = String(value)
  return /[",;\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const date = (ts: number) => new Date(ts).toLocaleDateString('sv-SE') // AAAA-MM-DD
const time = (ts: number) => new Date(ts).toLocaleTimeString('es-CR', { hour12: false })

/** CSV de paros, listo para abrir en Excel (con BOM para que respete tildes). */
export function downtimesCsv(state: AppState): string {
  const header = ['Fecha', 'Inicio', 'Fin', 'Duración', 'Motivo', 'Nota', 'Producto', 'Línea', 'Turno']
  const rows = [...state.downtimes]
    .sort((a, b) => a.start - b.start)
    .map((d) => [date(d.start), time(d.start), time(d.end), formatDuration(d.end - d.start), d.reason, d.note ?? '', d.product, d.line, d.shift])
  return '\uFEFF' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\n')
}

export function download(filename: string, content: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
