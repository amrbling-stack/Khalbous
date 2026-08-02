import { createClient, SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True once VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set (see .env.example). */
export const supabaseConfigured = Boolean(url && anonKey)

// When unconfigured we still export a client-shaped value so callers don't
// need to null-check on every use; useRoom checks supabaseConfigured before
// ever touching it.
export const supabase: SupabaseClient = supabaseConfigured
  ? createClient(url as string, anonKey as string)
  : (null as unknown as SupabaseClient)
