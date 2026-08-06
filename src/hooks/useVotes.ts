import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase, type VoteRow } from '../lib/supabase'
import type { Voter } from '../lib/voter'

export type Category = 'mockups' | 'sketches' | 'shirts'

export function useVotes(voter: Voter | null) {
  const [votes, setVotes] = useState<VoteRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('votes')
      .select('*')
      .order('created_at', { ascending: false })

    if (err) {
      setError(err.message)
      setLoading(false)
      return
    }
    setVotes((data ?? []) as VoteRow[])
    setError(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()

    const channel = supabase
      .channel('votes-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'votes' },
        () => {
          void refresh()
        },
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [refresh])

  const myVotes = useMemo(() => {
    if (!voter) return new Set<string>()
    return new Set(votes.filter((v) => v.voter_id === voter.id).map((v) => v.item_id))
  }, [votes, voter])

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const v of votes) {
      map.set(v.item_id, (map.get(v.item_id) ?? 0) + 1)
    }
    return map
  }, [votes])

  const toggle = useCallback(
    async (itemId: string, category: Category) => {
      if (!voter) return

      const existing = votes.find((v) => v.voter_id === voter.id && v.item_id === itemId)

      if (existing) {
        setVotes((prev) => prev.filter((v) => v.id !== existing.id))
        const { error: err } = await supabase.from('votes').delete().eq('id', existing.id)
        if (err) {
          setError(err.message)
          void refresh()
        }
        return
      }

      const optimistic: VoteRow = {
        id: `temp-${itemId}`,
        voter_name: voter.name,
        voter_id: voter.id,
        item_id: itemId,
        category,
        created_at: new Date().toISOString(),
      }
      setVotes((prev) => [optimistic, ...prev])

      const { data, error: err } = await supabase
        .from('votes')
        .insert({
          voter_name: voter.name,
          voter_id: voter.id,
          item_id: itemId,
          category,
        })
        .select()
        .single()

      if (err) {
        setError(err.message)
        void refresh()
        return
      }

      setVotes((prev) =>
        prev.map((v) => (v.id === optimistic.id ? (data as VoteRow) : v)),
      )
    },
    [voter, votes, refresh],
  )

  const voters = useMemo(() => {
    const map = new Map<string, string>()
    for (const v of votes) map.set(v.voter_id, v.voter_name)
    return [...map.entries()].map(([id, name]) => ({ id, name }))
  }, [votes])

  return { votes, myVotes, counts, toggle, loading, error, voters, refresh }
}
