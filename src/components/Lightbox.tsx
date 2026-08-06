import { useEffect, useRef, type TouchEvent } from 'react'
import type { GalleryItem } from './GalleryCard'

type Props = {
  item: GalleryItem | null
  items: GalleryItem[]
  voted: boolean
  count: number
  onClose: () => void
  onToggle: () => void
  onNavigate: (item: GalleryItem) => void
  sketch?: boolean
}

export function Lightbox({
  item,
  items,
  voted,
  count,
  onClose,
  onToggle,
  onNavigate,
  sketch,
}: Props) {
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  const index = item ? items.findIndex((i) => i.id === item.id) : -1
  const hasNav = items.length > 1 && index >= 0
  const prev = hasNav ? items[(index - 1 + items.length) % items.length] : null
  const next = hasNav ? items[(index + 1) % items.length] : null

  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (!hasNav) return
      if (e.key === 'ArrowLeft' && prev) {
        e.preventDefault()
        onNavigate(prev)
      } else if (e.key === 'ArrowRight' && next) {
        e.preventDefault()
        onNavigate(next)
      }
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [item, hasNav, prev, next, onClose, onNavigate])

  if (!item) return null

  const onTouchStart = (e: TouchEvent) => {
    const t = e.changedTouches[0]
    touchStart.current = { x: t.clientX, y: t.clientY }
  }

  const onTouchEnd = (e: TouchEvent) => {
    if (!touchStart.current || !hasNav) return
    const t = e.changedTouches[0]
    const dx = t.clientX - touchStart.current.x
    const dy = t.clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return
    if (dx > 0 && prev) onNavigate(prev)
    else if (dx < 0 && next) onNavigate(next)
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title}>
      <button type="button" className="lightbox__backdrop" onClick={onClose} aria-label="Close" />
      <div
        className={`lightbox__panel ${sketch ? 'lightbox__panel--sketch' : ''}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {prev && (
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            onClick={() => onNavigate(prev)}
            aria-label="Previous"
          >
            ‹
          </button>
        )}
        {next && (
          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            onClick={() => onNavigate(next)}
            aria-label="Next"
          >
            ›
          </button>
        )}

        <img src={item.src} alt={item.title} draggable={false} />
        <div className="lightbox__bar">
          <div>
            {(item.family || item.style) && (
              <span className="card__tag">{item.family || item.style}</span>
            )}
            <h2>{item.title}</h2>
            {hasNav && (
              <p className="lightbox__count">
                {index + 1} / {items.length}
              </p>
            )}
          </div>
          <button
            type="button"
            className={`card__vote ${voted ? 'is-on' : ''}`}
            onClick={onToggle}
            aria-pressed={voted}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M12 20.5s-7.2-4.35-7.2-9.15A3.9 3.9 0 0 1 12 8.05a3.9 3.9 0 0 1 7.2 3.3C19.2 16.15 12 20.5 12 20.5Z"
                fill={voted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <span>
              {voted ? 'Favorited' : 'Favorite'} · {count}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
