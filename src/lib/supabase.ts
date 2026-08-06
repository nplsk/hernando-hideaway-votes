import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(url, key)

export type VoteRow = {
  id: string
  voter_name: string
  voter_id: string
  item_id: string
  category: 'mockups' | 'sketches' | 'shirts'
  created_at: string
}
