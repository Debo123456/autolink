"use server"

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

/**
 * Ensures a profiles row exists for the current user
 * Creates one if it doesn't exist, using email prefix as display_name
 */
export async function ensureUserProfile() {
  try {
    console.log('ensureUserProfile: Starting profile creation process')
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      console.error('Error getting user:', userError)
      console.error('User authentication details:', {
        userError: userError?.message,
        userExists: !!user,
        userId: user?.id
      })
      return { success: false, error: 'User not authenticated' }
    }

    // Check if profile already exists
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single()

    if (profileError && profileError.code !== 'PGRST116') {
      // PGRST116 is "not found" error, which is expected for new users
      console.error('Error checking profile:', profileError)
      console.error('Profile check details:', {
        userId: user.id,
        errorCode: profileError.code,
        errorMessage: profileError.message,
        errorDetails: profileError.details,
        errorHint: profileError.hint
      })
      return { success: false, error: `Failed to check profile: ${profileError.message}` }
    }

    // If profile exists, return success
    if (existingProfile) {
      return { success: true, profile: existingProfile }
    }

    // Create new profile
    const displayName = user.email?.split('@')[0] || 'User'
    console.log('ensureUserProfile: Creating new profile for user:', {
      userId: user.id,
      userEmail: user.email,
      displayName
    })
    
    const { data: newProfile, error: createError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        display_name: displayName,
        avatar_url: null,
        parish: null,
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating profile:', createError)
      console.error('Profile creation details:', {
        userId: user.id,
        userEmail: user.email,
        displayName,
        errorCode: createError.code,
        errorMessage: createError.message,
        errorDetails: createError.details,
        errorHint: createError.hint
      })
      return { success: false, error: `Failed to create profile: ${createError.message}` }
    }

    // Revalidate relevant paths
    revalidatePath('/')
    revalidatePath('/listings')
    revalidatePath('/new')

    return { success: true, profile: newProfile }
  } catch (error) {
    console.error('Unexpected error in ensureUserProfile:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Gets the current user's profile
 */
export async function getUserProfile() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { success: false, error: 'User not authenticated' }
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError) {
      console.error('Error getting profile:', profileError)
      return { success: false, error: 'Failed to get profile' }
    }

    return { success: true, profile }
  } catch (error) {
    console.error('Unexpected error in getUserProfile:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Updates the current user's profile
 */
export async function updateUserProfile(updates: {
  display_name?: string
  avatar_url?: string
  parish?: string
}) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { success: false, error: 'User not authenticated' }
    }

    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating profile:', updateError)
      return { success: false, error: 'Failed to update profile' }
    }

    // Revalidate relevant paths
    revalidatePath('/')
    revalidatePath('/listings')
    revalidatePath('/new')

    return { success: true, profile: updatedProfile }
  } catch (error) {
    console.error('Unexpected error in updateUserProfile:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}
