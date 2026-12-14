export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmer', danger, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="animate-fade-in fixed inset-0 z-[80] grid place-items-center bg-black/70 p-6 backdrop-blur-sm" onClick={(e) => { e.stopPropagation(); onCancel() }}>
      <div
        role="alertdialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in w-full max-w-sm rounded-2xl bg-ink-800 p-6 shadow-2xl ring-1 ring-white/10"
      >
        <h2 className="text-lg font-semibold text-neutral-50">{title}</h2>
        {message && <p className="mt-2 text-[15px] leading-relaxed text-neutral-400">{message}</p>}
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onCancel} className="h-11 rounded-xl px-4 font-medium text-neutral-300 hover:bg-white/5">
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className={`h-11 rounded-xl px-5 font-semibold transition active:scale-[0.97] ${
              danger ? 'bg-red-500/90 text-white hover:bg-red-500' : 'bg-gold-400 text-on-accent hover:bg-gold-300'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
