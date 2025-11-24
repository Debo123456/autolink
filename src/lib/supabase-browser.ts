import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { validateSupabaseEnv } from './env'

/**
 * Creates a Supabase client for browser-side operations
 * Uses the anonymous key and handles client-side authentication
 */
export const createClient = () => {
  if (!validateSupabaseEnv()) {
    throw new Error('Missing required Supabase environment variables. Please check your .env.local file.')
  }

  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

/**
 * Type-safe helper to get the current user
 */
export const getCurrentUser = async () => {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    console.error('Error getting current user:', error)
    return null
  }
  
  return user
}

/**
 * Type-safe helper to sign out
 */
export const signOut = async () => {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    console.error('Error signing out:', error)
    throw error
  }
}
