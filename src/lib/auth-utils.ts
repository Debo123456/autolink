import { createClient } from '@/lib/supabase-server'
import { ensureUserProfile } from '@/lib/actions/auth'

/**
 * Gets the current user and ensures their profile exists
 * Use this in server components that need user data
 */
export async function getCurrentUserWithProfile() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { user: null, profile: null, error: 'User not authenticated' }
    }

    // Ensure profile exists
    const profileResult = await ensureUserProfile()
    
    if (!profileResult.success) {
      return { user, profile: null, error: profileResult.error }
    }

    return { user, profile: profileResult.profile, error: null }
  } catch (error) {
    console.error('Error getting user with profile:', error)
    return { user: null, profile: null, error: 'An unexpected error occurred' }
  }
}

/**
 * Gets the current user's profile only
 * Use this when you know the user is authenticated
 */
export async function getCurrentUserProfile() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { profile: null, error: 'User not authenticated' }
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError) {
      return { profile: null, error: 'Profile not found' }
    }

    return { profile, error: null }
  } catch (error) {
    console.error('Error getting user profile:', error)
    return { profile: null, error: 'An unexpected error occurred' }
  }
}
