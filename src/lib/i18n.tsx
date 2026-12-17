import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const es = {
  'app.tagline': 'Ciclos y tiempos inactivos de tu línea',
  'nav.timer': 'Cronómetro',
  'nav.log': 'Registro',
  'nav.summary': 'Resumen',
  'nav.settings': 'Ajustes',
  'timer.new': 'Nueva jornada',
  'timer.newHint': 'Elige la línea y la duración de un ciclo. Cada vez que pauses, se guarda el motivo y cuánto duró.',
  'timer.product': 'Producto',
  'timer.line': 'Línea',
  'timer.cycle': 'Duración del ciclo',
  'timer.cycleHint': 'HH:MM:SS',
  'timer.start': 'Iniciar jornada',
  'timer.pause': 'Pausar',
  'timer.resume': 'Reanudar',
  'timer.finish': 'Finalizar jornada',
  'timer.remaining': 'para terminar el ciclo',
  'timer.paused': 'En pausa',
  'timer.pausedFor': 'Pausa por',
  'timer.cycles': 'Ciclos completados',
  'timer.productive': 'Tiempo productivo',
  'timer.downtime': 'Tiempo inactivo',
  'timer.shift': 'Turno',
  'timer.startedAt': 'Inició',
  'timer.stops': 'Paros de esta jornada',
  'timer.noStops': 'Sin paros todavía. Así se ve una buena jornada.',
  'timer.confirmFinish': '¿Finalizar la jornada? Se guardará en el registro.',
  'reason.title': '¿Por qué se detiene la línea?',
  'reason.note': 'Detalle',
  'reason.notePlaceholder': 'Opcional. Obligatorio si eliges "Otro".',
  'reason.confirm': 'Registrar pausa',
  'common.cancel': 'Cancelar',
  'log.title': 'Registro de paros',
  'log.export': 'Exportar CSV',
  'log.all': 'Todos los motivos',
  'log.allProducts': 'Todos los productos',
  'log.empty': 'Todavía no hay paros registrados.',
  'log.date': 'Fecha',
  'log.time': 'Horario',
  'log.duration': 'Duración',
  'log.reason': 'Motivo',
  'log.where': 'Producto · línea',
  'log.shift': 'Turno',
  'log.delete': 'Eliminar',
  'log.sessions': 'jornadas',
  'summary.title': 'Resumen',
  'summary.today': 'Hoy',
  'summary.week': '7 días',
  'summary.month': '30 días',
  'summary.availability': 'Disponibilidad',
  'summary.availabilityHint': 'productivo ÷ (productivo + inactivo)',
  'summary.productive': 'Productivo',
  'summary.downtime': 'Inactivo',
  'summary.cycles': 'Ciclos',
  'summary.stops': 'paros',
  'summary.byReason': 'Tiempo inactivo por motivo',
  'summary.byDay': 'Productivo e inactivo por día',
  'summary.empty': 'Sin datos en este periodo.',
  'summary.demo': 'Cargar datos de ejemplo',
  'summary.demoHint': 'Llena 7 días de jornadas ficticias para ver cómo se ve el resumen.',
  'settings.title': 'Ajustes',
  'settings.products': 'Productos y líneas',
  'settings.productsHint': 'Una fila por producto: Producto: Línea 1, Línea 2',
  'settings.reasons': 'Motivos de paro',
  'settings.reasonsHint': 'Uno por fila',
  'settings.shifts': 'Turnos',
  'settings.defaultCycle': 'Ciclo por defecto',
  'settings.save': 'Guardar ajustes',
  'settings.saved': 'Guardado',
  'settings.data': 'Datos',
  'settings.dataHint': 'Todo se guarda en este navegador. Descarga una copia para no perderla.',
  'settings.backup': 'Descargar copia (JSON)',
  'settings.restore': 'Restaurar copia',
  'settings.clear': 'Borrar todo',
  'settings.confirmClear': '¿Borrar todas las jornadas y paros? No se puede deshacer.',
  'settings.restoreError': 'El archivo no es una copia válida de Tiempos.',
}

type Key = keyof typeof es
type Dict = Record<Key, string>

const en: Dict = {
  'app.tagline': "Cycles and downtime for your line",
  'nav.timer': 'Timer',
  'nav.log': 'Log',
  'nav.summary': 'Summary',
  'nav.settings': 'Settings',
  'timer.new': 'New shift run',
  'timer.newHint': 'Pick the line and how long one cycle takes. Every pause stores its reason and how long it lasted.',
  'timer.product': 'Product',
  'timer.line': 'Line',
  'timer.cycle': 'Cycle length',
  'timer.cycleHint': 'HH:MM:SS',
  'timer.start': 'Start run',
  'timer.pause': 'Pause',
  'timer.resume': 'Resume',
  'timer.finish': 'Finish run',
  'timer.remaining': 'left in this cycle',
  'timer.paused': 'Paused',
  'timer.pausedFor': 'Paused for',
  'timer.cycles': 'Cycles completed',
  'timer.productive': 'Productive time',
  'timer.downtime': 'Downtime',
  'timer.shift': 'Shift',
  'timer.startedAt': 'Started',
  'timer.stops': 'Stops in this run',
  'timer.noStops': 'No stops yet. That is what a good run looks like.',
  'timer.confirmFinish': 'Finish this run? It will be saved to the log.',
  'reason.title': 'Why is the line stopping?',
  'reason.note': 'Details',
  'reason.notePlaceholder': 'Optional. Required when you pick "Otro" (other).',
  'reason.confirm': 'Log pause',
  'common.cancel': 'Cancel',
  'log.title': 'Downtime log',
  'log.export': 'Export CSV',
  'log.all': 'All reasons',
  'log.allProducts': 'All products',
  'log.empty': 'No stops logged yet.',
  'log.date': 'Date',
  'log.time': 'Time',
  'log.duration': 'Duration',
  'log.reason': 'Reason',
  'log.where': 'Product · line',
  'log.shift': 'Shift',
  'log.delete': 'Delete',
  'log.sessions': 'runs',
  'summary.title': 'Summary',
  'summary.today': 'Today',
  'summary.week': '7 days',
  'summary.month': '30 days',
  'summary.availability': 'Availability',
  'summary.availabilityHint': 'productive ÷ (productive + downtime)',
  'summary.productive': 'Productive',
  'summary.downtime': 'Downtime',
  'summary.cycles': 'Cycles',
  'summary.stops': 'stops',
  'summary.byReason': 'Downtime by reason',
  'summary.byDay': 'Productive vs. downtime per day',
  'summary.empty': 'No data in this period.',
  'summary.demo': 'Load sample data',
  'summary.demoHint': 'Fills 7 days of made-up runs so you can see the summary.',
  'settings.title': 'Settings',
  'settings.products': 'Products and lines',
  'settings.productsHint': 'One row per product: Product: Line 1, Line 2',
  'settings.reasons': 'Stop reasons',
  'settings.reasonsHint': 'One per row',
  'settings.shifts': 'Shifts',
  'settings.defaultCycle': 'Default cycle',
  'settings.save': 'Save settings',
  'settings.saved': 'Saved',
  'settings.data': 'Data',
  'settings.dataHint': 'Everything is stored in this browser. Download a copy so you do not lose it.',
  'settings.backup': 'Download backup (JSON)',
  'settings.restore': 'Restore backup',
  'settings.clear': 'Delete everything',
  'settings.confirmClear': 'Delete every run and stop? This cannot be undone.',
  'settings.restoreError': 'That file is not a valid Tiempos backup.',
}

export type Lang = 'es' | 'en'
const dicts: Record<Lang, Dict> = { es, en }

interface I18n {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: Key) => string
  locale: string
}

const Ctx = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('tiempos:lang')
    if (saved === 'es' || saved === 'en') return saved
    return navigator.language.startsWith('es') ? 'es' : 'en'
  })
  useEffect(() => {
    localStorage.setItem('tiempos:lang', lang)
    document.documentElement.lang = lang
  }, [lang])
  const value: I18n = { lang, setLang, t: (k) => dicts[lang][k], locale: lang === 'es' ? 'es-CR' : 'en-US' }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useI18n fuera de I18nProvider')
  return ctx
}
