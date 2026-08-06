type Voter = {
  id: string
  name: string
}

type Props = {
  voters: Voter[]
  className?: string
}

const PALETTE = [
  { bg: 'rgba(92, 77, 107, 0.18)', fg: '#5c4d6b' },
  { bg: 'rgba(106, 143, 150, 0.22)', fg: '#3f6a70' },
  { bg: 'rgba(216, 137, 106, 0.22)', fg: '#8a4a32' },
  { bg: 'rgba(74, 98, 72, 0.18)', fg: '#3d523c' },
  { bg: 'rgba(140, 110, 70, 0.2)', fg: '#6b5330' },
  { bg: 'rgba(90, 110, 150, 0.2)', fg: '#3d4e72' },
]

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function colorFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

export function VoterChips({ voters, className }: Props) {
  if (voters.length === 0) return null

  const sorted = [...voters].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <ul className={`voter-chips ${className ?? ''}`.trim()} aria-label="Voters">
      {sorted.map((voter) => {
        const color = colorFor(voter.id)
        return (
          <li key={voter.id} className="voter-chips__item">
            <button
              type="button"
              className="voter-chips__chip"
              style={{ background: color.bg, color: color.fg }}
              aria-label={voter.name}
            >
              <span aria-hidden="true">{initials(voter.name)}</span>
              <span className="voter-chips__popover" role="tooltip">
                {voter.name}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
