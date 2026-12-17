import { useEffect, useMemo, useState, type Dispatch } from 'react'
import { CheckCircle2, Clock, Coffee, Flag, Pause, Play, Repeat } from 'lucide-react'
import type { AppState } from '../lib/types'
import type { Action } from '../lib/store'
import { cycleState, formatDuration, formatShort, parseDuration, productiveMs, shiftFor } from '../lib/time'
import { useI18n } from '../lib/i18n'
import ReasonDialog from './ReasonDialog'
import Ring from './Ring'

export function useNow(active: boolean, every = 250) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(id)
  }, [active, every])
  return now
}

interface Props {
  state: AppState
  dispatch: Dispatch<Action>
}

export default function TimerView({ state, dispatch }: Props) {
  return state.active ? <Running state={state} dispatch={dispatch} /> : <Setup state={state} dispatch={dispatch} />
}

function Setup({ state, dispatch }: Props) {
  const { t } = useI18n()
  const { products, defaultCycleSeconds } = state.settings
  const [product, setProduct] = useState(products[0]?.name ?? '')
  const lines = products.find((p) => p.name === product)?.lines ?? []
  const [line, setLine] = useState(lines[0] ?? '')
  const [cycle, setCycle] = useState(formatDuration(defaultCycleSeconds * 1000))
  const seconds = parseDuration(cycle)

  useEffect(() => {
    if (!lines.includes(line)) setLine(lines[0] ?? '')
  }, [product])

  const presets = [5 * 60, 15 * 60, 30 * 60, 60 * 60]

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="card p-6 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight">{t('timer.new')}</h2>
        <p className="mt-2 max-w-md text-sm text-slate-400">{t('timer.newHint')}</p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <label>
            <span className="label">{t('timer.product')}</span>
            <select className="field" value={product} onChange={(e) => setProduct(e.target.value)}>
              {products.map((p) => (
                <option key={p.name}>{p.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">{t('timer.line')}</span>
            <select className="field" value={line} onChange={(e) => setLine(e.target.value)}>
              {lines.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="label">
              {t('timer.cycle')} <span className="normal-case text-slate-500">({t('timer.cycleHint')})</span>
            </span>
            <input
              className={`field font-mono text-lg tracking-widest ${seconds ? '' : 'border-rose-500/60'}`}
              value={cycle}
              onChange={(e) => setCycle(e.target.value)}
              inputMode="numeric"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {presets.map((p) => (
                <button key={p} type="button" className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => setCycle(formatDuration(p * 1000))}>
                  {formatShort(p * 1000)}
                </button>
              ))}
            </div>
          </label>
        </div>

        <button
          className="btn-primary mt-8 w-full !py-3.5 text-base"
          disabled={!seconds || !product || !line}
          onClick={() => seconds && dispatch({ type: 'start', product, line, cycleSeconds: seconds, now: Date.now() })}
        >
          <Play size={18} /> {t('timer.start')}
        </button>
      </section>

      <section className="card flex flex-col items-center justify-center p-8 text-center">
        <Ring progress={0} size={260}>
          <div className="text-5xl font-bold tabular-nums tracking-tight text-slate-200">{seconds ? formatDuration(seconds * 1000) : '--:--:--'}</div>
          <div className="mt-1 text-xs uppercase tracking-widest text-slate-500">{t('timer.cycle')}</div>
        </Ring>
        <p className="mt-6 text-sm text-slate-400">
          {product} · {line}
        </p>
      </section>
    </div>
  )
}

function Running({ state, dispatch }: Props) {
  const { t, locale } = useI18n()
  const active = state.active!
  const now = useNow(true)
  const [asking, setAsking] = useState(false)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const cycle = cycleState(active, now)
  const worked = productiveMs(active, now)
  const paused = active.pause !== null

  const stops = useMemo(() => state.downtimes.filter((d) => d.sessionId === active.id).reverse(), [state.downtimes, active.id])
  const closedDowntime = stops.reduce((acc, d) => acc + (d.end - d.start), 0)
  const openDowntime = active.pause ? now - active.pause.startedAt : 0
  const shift = shiftFor(new Date(now), state.settings.shifts)
  const time = (ts: number) => new Date(ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500">
              {active.product} · {active.line}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {t('timer.startedAt')} {time(active.startedAt)} · {t('timer.shift')}: {shift ?? '—'}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              paused ? 'bg-amber-400/15 text-amber-300' : 'bg-emerald-400/15 text-emerald-300'
            }`}
          >
            {paused ? t('timer.paused') : '● REC'}
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <Ring progress={cycle.progress} size={300} paused={paused}>
            {paused ? (
              <>
                <Coffee className="mx-auto text-amber-300" size={28} />
                <div className="mt-2 text-5xl font-bold tabular-nums tracking-tight text-amber-200">{formatDuration(openDowntime)}</div>
                <div className="mt-1 max-w-[12rem] truncate text-xs text-amber-200/70">
                  {t('timer.pausedFor')}: {active.pause!.reason}
                </div>
              </>
            ) : (
              <>
                <div className="text-6xl tracking-tight font-bold tabular-nums">{formatDuration(cycle.remainingMs)}</div>
                <div className="mt-1 text-xs uppercase tracking-widest text-slate-400">{t('timer.remaining')}</div>
              </>
            )}
          </Ring>

          <div className="mt-8 flex w-full max-w-md flex-wrap justify-center gap-3">
            {paused ? (
              <button className="btn-primary flex-1 !py-3.5 text-base" onClick={() => dispatch({ type: 'resume', now: Date.now() })}>
                <Play size={18} /> {t('timer.resume')}
              </button>
            ) : (
              <button className="btn-warn flex-1 !py-3.5 text-base" onClick={() => setAsking(true)}>
                <Pause size={18} /> {t('timer.pause')}
              </button>
            )}
            {confirmFinish ? (
              <div className="flex flex-1 gap-2">
                <button className="btn-danger flex-1 !py-3.5" onClick={() => dispatch({ type: 'finish', now: Date.now() })}>
                  <CheckCircle2 size={18} /> OK
                </button>
                <button className="btn-ghost !py-3.5" onClick={() => setConfirmFinish(false)}>
                  {t('common.cancel')}
                </button>
              </div>
            ) : (
              <button className="btn-ghost flex-1 !py-3.5 text-base" onClick={() => setConfirmFinish(true)} title={t('timer.confirmFinish')}>
                <Flag size={18} /> {t('timer.finish')}
              </button>
            )}
          </div>
          {confirmFinish && <p className="mt-3 text-xs text-slate-400">{t('timer.confirmFinish')}</p>}
        </div>
      </section>

      <aside className="flex flex-col gap-6">
        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          <Stat icon={<Repeat size={18} />} label={t('timer.cycles')} value={String(cycle.completed)} tone="indigo" />
          <Stat icon={<Clock size={18} />} label={t('timer.productive')} value={formatDuration(worked)} tone="emerald" />
          <Stat icon={<Coffee size={18} />} label={t('timer.downtime')} value={formatDuration(closedDowntime + openDowntime)} tone="amber" />
        </div>

        <div className="card flex-1 p-5">
          <h3 className="text-sm font-semibold text-slate-300">{t('timer.stops')}</h3>
          {stops.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">{t('timer.noStops')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/5">
              {stops.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{d.reason}</p>
                    <p className="text-xs text-slate-500">
                      {time(d.start)} – {time(d.end)}
                      {d.note ? ` · ${d.note}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-amber-300">{formatShort(d.end - d.start)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {asking && (
        <ReasonDialog
          reasons={state.settings.reasons}
          onCancel={() => setAsking(false)}
          onConfirm={(reason, note) => {
            dispatch({ type: 'pause', reason, note, now: Date.now() })
            setAsking(false)
          }}
        />
      )}
    </div>
  )
}

const TONES = {
  indigo: 'from-indigo-500/20 text-indigo-300',
  emerald: 'from-emerald-500/20 text-emerald-300',
  amber: 'from-amber-500/20 text-amber-300',
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: keyof typeof TONES }) {
  return (
    <div className={`card bg-gradient-to-br to-transparent p-4 ${TONES[tone]}`}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide opacity-90">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums text-white sm:text-2xl">{value}</div>
    </div>
  )
}
