import { formatById } from '../lib/formats'

export default function FormatBadge({ format, className = '' }) {
  const f = formatById(format)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-[3px] text-[10.5px] font-semibold tracking-wide text-white/90 ring-1 ring-white/10 backdrop-blur-md ${className}`}
    >
      <span className="size-1.5 rounded-full" style={{ background: f.color, boxShadow: `0 0 8px ${f.color}` }} />
      {f.badge}
    </span>
  )
}
