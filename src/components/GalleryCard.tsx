import { motion } from 'framer-motion'

export type GalleryItem = {
  id: string
  src: string
  title: string
  family?: string
  style?: string
}

type Props = {
  item: GalleryItem
  voted: boolean
  count: number
  onToggle: () => void
  onOpen: () => void
  sketch?: boolean
}

export function GalleryCard({ item, voted, count, onToggle, onOpen, sketch }: Props) {
  return (
    <motion.article
      className={`card ${voted ? 'card--voted' : ''} ${sketch ? 'card--sketch' : ''}`}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <button type="button" className="card__media" onClick={onOpen} aria-label={`View ${item.title}`}>
        <img src={item.src} alt={item.title} loading="lazy" />
      </button>
      <div className="card__meta">
        <div className="card__text">
          {(item.family || item.style) && (
            <span className="card__tag">{item.family || item.style}</span>
          )}
          <h3 className="card__title">{item.title}</h3>
        </div>
        <button
          type="button"
          className={`card__vote ${voted ? 'is-on' : ''}`}
          onClick={onToggle}
          aria-pressed={voted}
          aria-label={voted ? `Remove vote for ${item.title}` : `Vote for ${item.title}`}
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
          <span>{count}</span>
        </button>
      </div>
    </motion.article>
  )
}
