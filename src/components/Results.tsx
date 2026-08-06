import type { GalleryItem } from './GalleryCard'
import type { VoteRow } from '../lib/supabase'
import type { Category } from '../hooks/useVotes'
import { VoterChips } from './VoterChips'

type Props = {
  items: GalleryItem[]
  votes: VoteRow[]
  counts: Map<string, number>
  myVotes: Set<string>
  onOpen: (item: GalleryItem, navItems: GalleryItem[]) => void
}

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'mockups', label: 'Mockups' },
  { id: 'shirts', label: 'Shirt Colors' },
  { id: 'sketches', label: 'Logo Sketches' },
]

function categoryOf(id: string): Category {
  if (id.startsWith('sketch-')) return 'sketches'
  if (id.startsWith('shirt-')) return 'shirts'
  return 'mockups'
}

function votersForItem(votes: VoteRow[], itemId: string) {
  const map = new Map<string, string>()
  for (const v of votes) {
    if (v.item_id === itemId) map.set(v.voter_id, v.voter_name)
  }
  return [...map.entries()].map(([id, name]) => ({ id, name }))
}

export function Results({ items, votes, counts, myVotes, onOpen }: Props) {
  const byId = new Map(items.map((i) => [i.id, i]))

  const ranked = [...counts.entries()]
    .map(([id, count]) => ({ item: byId.get(id), count }))
    .filter((r): r is { item: GalleryItem; count: number } => Boolean(r.item))
    .sort((a, b) => b.count - a.count || a.item.title.localeCompare(b.item.title))

  const rankedByCategory = CATEGORIES.map(({ id, label }) => ({
    id,
    label,
    rows: ranked.filter((r) => categoryOf(r.item.id) === id),
  }))

  const myPicksByCategory = CATEGORIES.map(({ id, label }) => ({
    id,
    label,
    items: items.filter((i) => myVotes.has(i.id) && categoryOf(i.id) === id),
  })).filter((g) => g.items.length > 0)

  const voters = new Map<string, string>()
  for (const v of votes) voters.set(v.voter_id, v.voter_name)

  return (
    <div className="results">
      <section className="results__block">
        <h2>Leaderboard</h2>
        <p className="results__sub">
          {voters.size} {voters.size === 1 ? 'person has' : 'people have'} voted · {votes.length}{' '}
          total favorites
        </p>
        {ranked.length === 0 ? (
          <p className="results__empty">No votes yet — be the first to heart a design.</p>
        ) : (
          <div className="results__categories">
            {rankedByCategory.map(({ id, label, rows }) => (
              <div key={id} className="results__category">
                <h3>{label}</h3>
                {rows.length === 0 ? (
                  <p className="results__empty">No favorites in this category yet.</p>
                ) : (
                  <ol className="results__list">
                    {rows.map(({ item, count }, i) => {
                      const itemVoters = votersForItem(votes, item.id)
                      return (
                        <li key={item.id} className="results__item">
                          <button
                            type="button"
                            className="results__row"
                            onClick={() => onOpen(item, rows.map((r) => r.item))}
                          >
                            <span className="results__rank">{i + 1}</span>
                            <img src={item.src} alt="" className="results__thumb" />
                            <div className="results__info">
                              <strong>{item.title}</strong>
                              <span>{item.family || item.style || 'Design'}</span>
                            </div>
                          </button>
                          <div className="results__meta">
                            <span className="results__count">
                              {count} {count === 1 ? 'vote' : 'votes'}
                            </span>
                            <VoterChips voters={itemVoters} className="results__item-chips" />
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="results__block">
        <h2>Your picks</h2>
        {myPicksByCategory.length === 0 ? (
          <p className="results__empty">You haven&apos;t favorited anything yet.</p>
        ) : (
          <div className="results__categories">
            {myPicksByCategory.map(({ id, label, items: picks }) => (
              <div key={id} className="results__category">
                <h3>{label}</h3>
                <div className="results__picks">
                  {picks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="results__pick"
                      onClick={() => onOpen(item, picks)}
                    >
                      <img src={item.src} alt={item.title} />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {voters.size > 0 && (
        <section className="results__block">
          <h2>Voters</h2>
          <div className="results__voters">
            {[...voters.entries()]
              .sort((a, b) => a[1].localeCompare(b[1]))
              .map(([id, name]) => (
                <span key={id} className="results__voter">
                  {name}
                </span>
              ))}
          </div>
        </section>
      )}
    </div>
  )
}
