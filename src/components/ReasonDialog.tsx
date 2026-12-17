import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useI18n } from '../lib/i18n'

interface Props {
  reasons: string[]
  onCancel: () => void
  onConfirm: (reason: string, note?: string) => void
}

const OTHER = 'Otro'

export default function ReasonDialog({ reasons, onCancel, onConfirm }: Props) {
  const { t } = useI18n()
  const [reason, setReason] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const needsNote = reason === OTHER && note.trim() === ''

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center" onClick={onCancel}>
      <div role="dialog" aria-modal="true" className="card w-full max-w-xl p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold">{t('reason.title')}</h2>
          <button className="text-slate-400 hover:text-white" onClick={onCancel} aria-label={t('common.cancel')}>
            <X size={20} />
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {reasons.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`rounded-xl border px-3 py-2 text-sm transition ${
                reason === r ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <label className="mt-5 block">
          <span className="label">{t('reason.note')}</span>
          <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('reason.notePlaceholder')} />
        </label>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onCancel}>
            {t('common.cancel')}
          </button>
          <button className="btn-warn" disabled={!reason || needsNote} onClick={() => reason && onConfirm(reason, note)}>
            {t('reason.confirm')}
          </button>
        </div>
      </div>
    </div>
  )
}
