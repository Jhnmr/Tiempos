import { useMemo, useState, type Dispatch } from 'react'
import { Activity, Coffee, Gauge, Repeat, Sparkles } from 'lucide-react'
import type { AppState } from '../lib/types'
import type { Action } from '../lib/store'
import { DAY_MS, formatShort, startOfDay } from '../lib/time'
import { summarize } from '../lib/stats'
import { demoState } from '../lib/demo'
import { useI18n } from '../lib/i18n'

const RANGES = [
  { days: 1, key: 'summary.today' },
  { days: 7, key: 'summary.week' },
  { days: 30, key: 'summary.month' },
] as const

export default function SummaryView({ state, dispatch }: { state: AppState; dispatch: Dispatch<Action> }) {
  const { t, locale } = useI18n()
  const [days, setDays] = useState<number>(7)
  const now = Date.now()
  const from = startOfDay(now) - (days - 1) * DAY_MS
  const s = useMemo(() => summarize(state, from, Math.max(days, 7), now), [state, from, days])
  const hasData = state.sessions.length > 0 || state.downtimes.length > 0
  const maxReason = Math.max(1, ...s.byReason.map((r) => r.ms))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">{t('summary.title')}</h2>
        <div className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-sm">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${days === r.days ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {t(r.key)}
            </button>
          ))}
        </div>
      </div>

      {!hasData && (
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <Sparkles className="text-indigo-300" />
          <p className="max-w-sm text-sm text-slate-400">{t('summary.demoHint')}</p>
          <button className="btn-primary" onClick={() => dispatch({ type: 'replace', state: { ...demoState(Date.now(), state.settings) } })}>
            {t('summary.demo')}
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<Gauge size={18} />} label={t('summary.availability')} value={`${Math.round(s.availability * 100)} %`} hint={t('summary.availabilityHint')} accent="text-cyan-300" />
        <Kpi icon={<Activity size={18} />} label={t('summary.productive')} value={formatShort(s.workedMs)} hint={`${s.sessions} ${t('log.sessions')}`} accent="text-emerald-300" />
        <Kpi icon={<Coffee size={18} />} label={t('summary.downtime')} value={formatShort(s.downtimeMs)} hint={`${s.stops} ${t('summary.stops')}`} accent="text-amber-300" />
        <Kpi icon={<Repeat size={18} />} label={t('summary.cycles')} value={String(s.cycles)} accent="text-indigo-300" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h3 className="text-sm font-semibold text-slate-300">{t('summary.byReason')}</h3>
          {s.byReason.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">{t('summary.empty')}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {s.byReason.slice(0, 8).map((r) => (
                <li key={r.reason}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="truncate text-slate-300">{r.reason}</span>
                    <span className="shrink-0 font-mono text-xs text-slate-400">
                      {formatShort(r.ms)} · {r.count}×
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-ink-700">
                    <div className="h-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-400" style={{ width: `${(r.ms / maxReason) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300">{t('summary.byDay')}</h3>
            <div className="flex gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-sm bg-gradient-to-b from-indigo-400 to-cyan-400" /> {t('summary.productive')}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> {t('summary.downtime')}
              </span>
            </div>
          </div>
          <DayChart data={s.byDay.slice(-Math.max(days, 7))} locale={locale} />
        </section>
      </div>
    </div>
  )
}

function Kpi({ icon, label, value, hint, accent }: { icon: React.ReactNode; label: string; value: string; hint?: string; accent: string }) {
  return (
    <div className="card p-5">
      <div className={`flex items-center gap-2 text-xs font-medium uppercase tracking-wide ${accent}`}>
        {icon} {label}
      </div>
      <div className="mt-3 text-3xl font-bold tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  )
}

function DayChart({ data, locale }: { data: { day: number; productiveMs: number; downtimeMs: number }[]; locale: string }) {
  const max = Math.max(1, ...data.map((d) => d.productiveMs + d.downtimeMs))
  const label = (ts: number) =>
    data.length > 10 ? new Date(ts).getDate() : new Date(ts).toLocaleDateString(locale, { weekday: 'short' }).replace('.', '')
  return (
    <div className="mt-6 flex h-56 items-end gap-1.5 sm:gap-2">
      {data.map((d) => {
        const total = d.productiveMs + d.downtimeMs
        return (
          <div key={d.day} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
            <div className="relative flex w-full max-w-10 flex-col justify-end overflow-hidden rounded-lg" style={{ height: `${(total / max) * 100}%` }}>
              <div className="bg-amber-400/90" style={{ height: `${total ? (d.downtimeMs / total) * 100 : 0}%` }} />
              <div className="flex-1 bg-gradient-to-b from-indigo-400 to-cyan-500" />
              <span className="pointer-events-none absolute -top-0 left-1/2 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-black/80 px-2 py-1 text-[10px] group-hover:block">
                {formatShort(d.productiveMs)} / {formatShort(d.downtimeMs)}
              </span>
            </div>
            <span className="text-[11px] capitalize text-slate-500">{label(d.day)}</span>
          </div>
        )
      })}
    </div>
  )
}
