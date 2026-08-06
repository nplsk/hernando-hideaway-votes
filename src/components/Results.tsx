import type { GalleryItem } from './GalleryCard'
import type { VoteRow } from '../lib/supabase'

type Props = {
  items: GalleryItem[]
  votes: VoteRow[]
  counts: Map<string, number>
  myVotes: Set<string>
}

export function Results({ items, votes, counts, myVotes }: Props) {
  const byId = new Map(items.map((i) => [i.id, i]))

  const ranked = [...counts.entries()]
    .map(([id, count]) => ({ item: byId.get(id), count }))
    .filter((r): r is { item: GalleryItem; count: number } => Boolean(r.item))
    .sort((a, b) => b.count - a.count || a.item.title.localeCompare(b.item.title))

  const myPicks = items.filter((i) => myVotes.has(i.id))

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
          <ol className="results__list">
            {ranked.slice(0, 20).map(({ item, count }, i) => (
              <li key={item.id} className="results__row">
                <span className="results__rank">{i + 1}</span>
                <img src={item.src} alt="" className="results__thumb" />
                <div className="results__info">
                  <strong>{item.title}</strong>
                  <span>{item.family || item.style || 'Design'}</span>
                </div>
                <span className="results__count">
                  {count} {count === 1 ? 'vote' : 'votes'}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="results__block">
        <h2>Your picks</h2>
        {myPicks.length === 0 ? (
          <p className="results__empty">You haven&apos;t favorited anything yet.</p>
        ) : (
          <div className="results__picks">
            {myPicks.map((item) => (
              <figure key={item.id} className="results__pick">
                <img src={item.src} alt={item.title} />
                <figcaption>{item.title}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {voters.size > 0 && (
        <section className="results__block">
          <h2>Voters</h2>
          <div className="results__voters">
            {[...voters.values()].sort().map((name) => (
              <span key={name} className="results__voter">
                {name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
