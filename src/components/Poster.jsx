import { useEffect, useState } from 'react'
import TypoPoster from './TypoPoster'

/** Affiche : image si disponible, sinon affiche typographique. */
export default function Poster({ src, title, year, format, eager = false, compact = false, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  return (
    <div className={`relative h-full w-full bg-ink-800 ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={title}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <TypoPoster title={title} year={year} format={format} compact={compact} />
      )}
    </div>
  )
}
