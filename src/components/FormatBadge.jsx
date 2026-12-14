import { formatById } from '../lib/formats'

export default function FormatBadge({ format, className = '' }) {
  const f = formatById(format)
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-[2px] text-[9px] sm:gap-1.5 sm:px-2 sm:py-[3px] sm:text-[10.5px] font-semibold tracking-wide text-white/90 ring-1 ring-white/10 backdrop-blur-md ${className}`}
    >
      <span className="size-1 rounded-full sm:size-1.5" style={{ background: f.color, boxShadow: `0 0 8px ${f.color}` }} />
      {f.badge}
    </span>
  )
}
