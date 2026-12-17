import { useRef, useState, type Dispatch } from 'react'
import { Download, RotateCcw, Save, Trash2, Upload } from 'lucide-react'
import type { AppState, Settings } from '../lib/types'
import { DEFAULT_SETTINGS, EMPTY_STATE, type Action } from '../lib/store'
import { download } from '../lib/csv'
import { formatDuration, parseDuration } from '../lib/time'
import { useI18n } from '../lib/i18n'

const productsToText = (s: Settings) => s.products.map((p) => `${p.name}: ${p.lines.join(', ')}`).join('\n')

function textToProducts(text: string) {
  return text
    .split('\n')
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => {
      const [name, rest = ''] = row.split(':')
      const lines = rest.split(',').map((l) => l.trim()).filter(Boolean)
      return { name: name.trim(), lines: lines.length ? lines : ['Línea 1'] }
    })
    .filter((p) => p.name)
}

export default function SettingsView({ state, dispatch }: { state: AppState; dispatch: Dispatch<Action> }) {
  const { t } = useI18n()
  const [products, setProducts] = useState(productsToText(state.settings))
  const [reasons, setReasons] = useState(state.settings.reasons.join('\n'))
  const [shifts, setShifts] = useState(state.settings.shifts)
  const [cycle, setCycle] = useState(formatDuration(state.settings.defaultCycleSeconds * 1000))
  const [saved, setSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [error, setError] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const parsedProducts = textToProducts(products)
  const parsedReasons = reasons.split('\n').map((r) => r.trim()).filter(Boolean)
  const cycleSeconds = parseDuration(cycle)
  const valid = parsedProducts.length > 0 && parsedReasons.length > 0 && cycleSeconds !== null

  const save = () => {
    if (!valid) return
    dispatch({ type: 'settings', settings: { products: parsedProducts, reasons: parsedReasons, shifts: shifts.filter((s) => s.name.trim()), defaultCycleSeconds: cycleSeconds! } })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const reset = () => {
    setProducts(productsToText(DEFAULT_SETTINGS))
    setReasons(DEFAULT_SETTINGS.reasons.join('\n'))
    setShifts(DEFAULT_SETTINGS.shifts)
    setCycle(formatDuration(DEFAULT_SETTINGS.defaultCycleSeconds * 1000))
  }

  const restore = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as AppState
      if (!data.settings || !Array.isArray(data.sessions) || !Array.isArray(data.downtimes)) throw new Error()
      dispatch({ type: 'replace', state: { ...EMPTY_STATE, ...data } })
      setError('')
    } catch {
      setError(t('settings.restoreError'))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-bold">{t('settings.title')}</h2>
        <label className="block">
          <span className="label">{t('settings.products')}</span>
          <textarea className="field min-h-28 font-mono" value={products} onChange={(e) => setProducts(e.target.value)} />
          <span className="mt-1 block text-xs text-slate-500">{t('settings.productsHint')}</span>
        </label>
        <label className="block">
          <span className="label">{t('settings.reasons')}</span>
          <textarea className="field min-h-48" value={reasons} onChange={(e) => setReasons(e.target.value)} />
          <span className="mt-1 block text-xs text-slate-500">{t('settings.reasonsHint')}</span>
        </label>
      </section>

      <div className="space-y-6">
        <section className="card space-y-4 p-6">
          <span className="label">{t('settings.shifts')}</span>
          {shifts.map((s, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto_auto] gap-2">
              <input className="field" value={s.name} onChange={(e) => setShifts(shifts.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
              <input type="time" className="field" value={s.start} onChange={(e) => setShifts(shifts.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))} />
              <input type="time" className="field" value={s.end} onChange={(e) => setShifts(shifts.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))} />
            </div>
          ))}
          <label className="block pt-2">
            <span className="label">{t('settings.defaultCycle')}</span>
            <input className={`field font-mono ${cycleSeconds ? '' : 'border-rose-500/60'}`} value={cycle} onChange={(e) => setCycle(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2 pt-2">
            <button className="btn-primary" disabled={!valid} onClick={save}>
              <Save size={16} /> {saved ? t('settings.saved') : t('settings.save')}
            </button>
            <button className="btn-ghost" onClick={reset}>
              <RotateCcw size={16} />
            </button>
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <span className="label">{t('settings.data')}</span>
          <p className="text-sm text-slate-400">{t('settings.dataHint')}</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => download(`tiempos-copia-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), 'application/json')}>
              <Download size={16} /> {t('settings.backup')}
            </button>
            <button className="btn-ghost" onClick={() => file.current?.click()}>
              <Upload size={16} /> {t('settings.restore')}
            </button>
            <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} />
            {confirmClear ? (
              <button className="btn-danger" onClick={() => (dispatch({ type: 'replace', state: { ...EMPTY_STATE, settings: state.settings } }), setConfirmClear(false))}>
                <Trash2 size={16} /> {t('settings.confirmClear')}
              </button>
            ) : (
              <button className="btn-ghost text-rose-300" onClick={() => setConfirmClear(true)}>
                <Trash2 size={16} /> {t('settings.clear')}
              </button>
            )}
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
        </section>
      </div>
    </div>
  )
}
