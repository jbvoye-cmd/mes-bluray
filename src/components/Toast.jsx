import { CheckCircle2, AlertTriangle } from 'lucide-react'

export default function Toast({ toast }) {
  if (!toast) return null
  const Icon = toast.tone === 'error' ? AlertTriangle : CheckCircle2
  return (
    <div
      key={toast.key}
      role="status"
      className="animate-toast fixed bottom-[max(env(safe-area-inset-bottom),1.25rem)] left-1/2 z-[70] flex max-w-[92vw] items-center gap-2.5 rounded-full bg-ink-700/95 py-3 pr-5 pl-4 text-sm font-medium text-neutral-100 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl"
    >
      <Icon className={`size-[18px] shrink-0 ${toast.tone === 'error' ? 'text-red-400' : 'text-gold-400'}`} />
      <span className="truncate">{toast.message}</span>
    </div>
  )
}
