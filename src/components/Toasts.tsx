import { Toast } from '../hooks/useNotify'

const TONE_STYLES: Record<Toast['tone'], string> = {
  info: 'bg-paper text-ink border-ink',
  success: 'bg-night text-paper border-ink',
  danger: 'bg-blood text-paper border-ink',
  warn: 'bg-blood text-paper border-ink',
}

export function Toasts({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[min(92vw,420px)] pointer-events-none">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className={`pointer-events-auto animate-toast-in text-left border-[3px] shadow-panel-sm px-4 py-2.5 ${TONE_STYLES[t.tone]}`}
        >
          <div className="font-display text-sm uppercase tracking-tight">{t.title}</div>
          {t.body && <div className="text-xs opacity-85 mt-0.5 font-body">{t.body}</div>}
        </button>
      ))}
    </div>
  )
}
