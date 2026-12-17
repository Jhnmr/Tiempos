import { useEffect, useReducer, useState } from 'react'
import { BarChart3, Code2, ListChecks, Settings as SettingsIcon, Timer } from 'lucide-react'
import { loadState, reducer, saveState } from './lib/store'
import { useI18n } from './lib/i18n'
import TimerView from './components/TimerView'
import LogView from './components/LogView'
import SummaryView from './components/SummaryView'
import SettingsView from './components/SettingsView'

type Tab = 'timer' | 'log' | 'summary' | 'settings'

const TABS = [
  { id: 'timer', icon: Timer, key: 'nav.timer' },
  { id: 'log', icon: ListChecks, key: 'nav.log' },
  { id: 'summary', icon: BarChart3, key: 'nav.summary' },
  { id: 'settings', icon: SettingsIcon, key: 'nav.settings' },
] as const

const initialTab = (): Tab => {
  const hash = location.hash.slice(1)
  return TABS.some((t) => t.id === hash) ? (hash as Tab) : 'timer'
}

export default function App() {
  const { t, lang, setLang } = useI18n()
  const [state, dispatch] = useReducer(reducer, undefined, loadState)
  const [tab, setTab] = useState<Tab>(initialTab)

  useEffect(() => saveState(state), [state])
  useEffect(() => {
    history.replaceState(null, '', `#${tab}`)
  }, [tab])

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -right-40 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

      <header className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pt-6 sm:px-6">
        <div className="flex items-center gap-3">
          <img src="./favicon.svg" alt="" className="h-10 w-10" />
          <div>
            <h1 className="text-lg font-bold tracking-tight">Tiempos</h1>
            <p className="text-xs text-slate-400">{t('app.tagline')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs font-semibold">
            {(['es', 'en'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`rounded-lg px-2.5 py-1 uppercase transition ${lang === l ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <a href="https://github.com/Jhnmr/Tiempos" className="btn-ghost !px-2.5" aria-label="GitHub">
            <Code2 size={18} />
          </a>
        </div>
      </header>

      <nav className="relative mx-auto mt-6 max-w-6xl px-4 sm:px-6">
        <div className="flex gap-1 overflow-x-auto rounded-2xl border border-white/5 bg-ink-900/70 p-1.5">
          {TABS.map(({ id, icon: Icon, key }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                tab === id ? 'bg-gradient-to-r from-indigo-500/90 to-cyan-500/80 text-white shadow' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={17} />
              {t(key)}
              {id === 'timer' && state.active && (
                <span className={`h-2 w-2 rounded-full ${state.active.pause ? 'bg-amber-400' : 'animate-pulse bg-emerald-400'}`} />
              )}
            </button>
          ))}
        </div>
      </nav>

      <main className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {tab === 'timer' && <TimerView state={state} dispatch={dispatch} />}
        {tab === 'log' && <LogView state={state} dispatch={dispatch} />}
        {tab === 'summary' && <SummaryView state={state} dispatch={dispatch} />}
        {tab === 'settings' && <SettingsView state={state} dispatch={dispatch} />}
      </main>
    </div>
  )
}
