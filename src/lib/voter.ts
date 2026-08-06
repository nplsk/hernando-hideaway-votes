const VOTER_KEY = 'hernando-voter'

export type Voter = {
  id: string
  name: string
}

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function loadVoter(): Voter | null {
  try {
    const raw = localStorage.getItem(VOTER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Voter
    if (!parsed?.id || !parsed?.name) return null
    return parsed
  } catch {
    return null
  }
}

export function saveVoter(name: string): Voter {
  const existing = loadVoter()
  const voter: Voter = {
    id: existing?.id ?? createId(),
    name: name.trim(),
  }
  localStorage.setItem(VOTER_KEY, JSON.stringify(voter))
  return voter
}

export function clearVoter() {
  localStorage.removeItem(VOTER_KEY)
}
