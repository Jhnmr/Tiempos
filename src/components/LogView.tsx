import { useMemo, useState, type Dispatch } from 'react'
import { Download, Trash2 } from 'lucide-react'
import type { AppState } from '../lib/types'
import type { Action } from '../lib/store'
import { formatDuration } from '../lib/time'
import { download, downtimesCsv } from '../lib/csv'
import { useI18n } from '../lib/i18n'

export default function LogView({ state, dispatch }: { state: AppState; dispatch: Dispatch<Action> }) {
  const { t, locale } = useI18n()
  const [reason, setReason] = useState('')
  const [product, setProduct] = useState('')

  const reasons = useMemo(() => [...new Set(state.downtimes.map((d) => d.reason))].sort(), [state.downtimes])
  const products = useMemo(() => [...new Set(state.downtimes.map((d) => d.product))].sort(), [state.downtimes])
  const rows = useMemo(
    () =>
      state.downtimes
        .filter((d) => (!reason || d.reason === reason) && (!product || d.product === product))
        .sort((a, b) => b.start - a.start),
    [state.downtimes, reason, product],
  )
  const total = rows.reduce((acc, d) => acc + (d.end - d.start), 0)
  const day = (ts: number) => new Date(ts).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })
  const time = (ts: number) => new Date(ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 p-5">
        <div>
          <h2 className="text-lg font-bold">{t('log.title')}</h2>
          <p className="text-sm text-slate-400">
            {rows.length} · {formatDuration(total)} · {state.sessions.length} {t('log.sessions')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="field !w-auto" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="">{t('log.all')}</option>
            {reasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <select className="field !w-auto" value={product} onChange={(e) => setProduct(e.target.value)}>
            <option value="">{t('log.allProducts')}</option>
            {products.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <button
            className="btn-primary"
            disabled={state.downtimes.length === 0}
            onClick={() => download(`tiempos-paros-${new Date().toISOString().slice(0, 10)}.csv`, downtimesCsv(state))}
          >
            <Download size={16} /> {t('log.export')}
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-slate-500">{t('log.empty')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">{t('log.date')}</th>
                <th className="px-5 py-3 font-medium">{t('log.time')}</th>
                <th className="px-5 py-3 font-medium">{t('log.duration')}</th>
                <th className="px-5 py-3 font-medium">{t('log.reason')}</th>
                <th className="px-5 py-3 font-medium">{t('log.where')}</th>
                <th className="px-5 py-3 font-medium">{t('log.shift')}</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((d) => (
                <tr key={d.id} className="transition hover:bg-white/[0.03]">
                  <td className="whitespace-nowrap px-5 py-3 capitalize text-slate-300">{day(d.start)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-xs tabular-nums text-slate-400">
                    {time(d.start)} – {time(d.end)}
                  </td>
                  <td className="px-5 py-3 font-semibold tabular-nums text-amber-300">{formatDuration(d.end - d.start)}</td>
                  <td className="px-5 py-3">
                    <span className="font-medium">{d.reason}</span>
                    {d.note && <span className="block text-xs text-slate-500">{d.note}</span>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-400">
                    {d.product} · {d.line}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-400">{d.shift}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      className="text-slate-500 transition hover:text-rose-400"
                      title={t('log.delete')}
                      aria-label={t('log.delete')}
                      onClick={() => dispatch({ type: 'deleteDowntime', id: d.id })}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
