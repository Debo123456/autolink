/**
 * Example usage of Supabase clients
 * This file demonstrates how to use the typed Supabase clients
 */

import { createClient as createBrowserClient, getCurrentUser, signOut } from './supabase-browser'
import { createClient as createServerClient, createAdminClient, isAuthenticated } from './supabase-server'
import { ensureUserProfile, getUserProfile, updateUserProfile } from './actions/auth'
import type { Json } from '@/types/database'

// ===== BROWSER-SIDE EXAMPLES =====

/**
 * Example: Get current user in a React component
 */
export const useCurrentUser = async () => {
  try {
    const user = await getCurrentUser()
    return user
  } catch (error) {
    console.error('Failed to get current user:', error)
    return null
  }
}

/**
 * Example: Sign out user
 */
export const handleSignOut = async () => {
  try {
    await signOut()
    // Redirect to home page or show success message
    window.location.href = '/'
  } catch (error) {
    console.error('Failed to sign out:', error)
  }
}

/**
 * Example: Fetch listings with type safety
 */
export const fetchListings = async () => {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('listings')
    .select(`
      id,
      title,
      description,
      price,
      listing_type,
      condition,
      parish,
      images,
      status,
      created_at,
      profiles!listings_user_id_fkey (
        display_name,
        avatar_url
      )
    `)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching listings:', error)
    return []
  }
  
  return data
}

/**
 * Example: Create a new listing
 */
export const createListing = async (listingData: {
  user_id: string
  listing_type: 'have' | 'need'
  title: string
  description?: string
  make?: string
  model?: string
  year?: string
  condition?: 'new' | 'used' | 'refurb'
  price?: number
  currency?: string
  parish?: string
  images?: Json[]
  status?: string
}) => {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('listings')
    .insert([listingData])
    .select()
    .single()
  
  if (error) {
    console.error('Error creating listing:', error)
    throw error
  }
  
  return data
}

// ===== SERVER-SIDE EXAMPLES =====

/**
 * Example: Server action to get user's listings
 */
export const getUserListings = async (userId: string) => {
  const supabase = await createServerClient()
  
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching user listings:', error)
    return []
  }
  
  return data
}

/**
 * Example: Server action to check if user is authenticated
 */
export const requireAuth = async () => {
  const authenticated = await isAuthenticated()
  
  if (!authenticated) {
    throw new Error('Authentication required')
  }
  
  return true
}

// ===== ADMIN-ONLY EXAMPLES =====

/**
 * Example: Admin action to get all users (server-only)
 */
export const getAllUsers = async () => {
  const supabase = createAdminClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching all users:', error)
    return []
  }
  
  return data
}

/**
 * Example: Admin action to deactivate a listing
 */
export const deactivateListing = async (listingId: string) => {
  const supabase = createAdminClient()
  
  const { data, error } = await supabase
    .from('listings')
    .update({ status: 'closed' })
    .eq('id', listingId)
    .select()
    .single()
  
  if (error) {
    console.error('Error deactivating listing:', error)
    throw error
  }
  
  return data
}

// ===== TYPE-SAFE QUERIES =====

/**
 * Example: Type-safe query with joins
 */
export const getListingWithDetails = async (listingId: string) => {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('listings')
    .select(`
      *,
      profiles!listings_user_id_fkey (
        id,
        full_name,
        avatar_url,
        created_at
      )
    `)
    .eq('id', listingId)
    .single()
  
  if (error) {
    console.error('Error fetching listing details:', error)
    return null
  }
  
  return data
}

/**
 * Example: Type-safe query with filters
 */
export const searchListings = async (query: string, listingType?: 'have' | 'need', parish?: string) => {
  const supabase = createBrowserClient()
  
  let queryBuilder = supabase
    .from('listings')
    .select('*')
    .eq('status', 'active')
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
  
  if (listingType) {
    queryBuilder = queryBuilder.eq('listing_type', listingType)
  }
  
  if (parish) {
    queryBuilder = queryBuilder.eq('parish', parish)
  }
  
  const { data, error } = await queryBuilder
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error searching listings:', error)
    return []
  }
  
  return data
}

/**
 * Example: Add a comment to a listing
 */
export const addComment = async (commentData: {
  listing_id: string
  user_id: string
  message: string
  price_offer?: number
}) => {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('comments')
    .insert([commentData])
    .select()
    .single()
  
  if (error) {
    console.error('Error adding comment:', error)
    throw error
  }
  
  return data
}

/**
 * Example: Get comments for a listing
 */
export const getListingComments = async (listingId: string) => {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      profiles!comments_user_id_fkey (
        display_name,
        avatar_url
      )
    `)
    .eq('listing_id', listingId)
    .order('created_at', { ascending: true })
  
  if (error) {
    console.error('Error fetching comments:', error)
    return []
  }
  
  return data
}

/**
 * Example: Add/remove favorite
 */
export const toggleFavorite = async (userId: string, listingId: string) => {
  const supabase = createBrowserClient()
  
  // Check if already favorited
  const { data: existing } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_id', userId)
    .eq('listing_id', listingId)
    .single()
  
  if (existing) {
    // Remove favorite
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('listing_id', listingId)
    
    if (error) {
      console.error('Error removing favorite:', error)
      throw error
    }
    return false
  } else {
    // Add favorite
    const { error } = await supabase
      .from('favorites')
      .insert([{ user_id: userId, listing_id: listingId }])
    
    if (error) {
      console.error('Error adding favorite:', error)
      throw error
    }
    return true
  }
}

/**
 * Example: Report a listing
 */
export const reportListing = async (reportData: {
  listing_id: string
  reporter_id: string
  reason: string
}) => {
  const supabase = createBrowserClient()
  
  const { data, error } = await supabase
    .from('reports')
    .insert([reportData])
    .select()
    .single()
  
  if (error) {
    console.error('Error reporting listing:', error)
    throw error
  }
  
  return data
}

// ===== AUTH & PROFILE EXAMPLES =====

/**
 * Example: Ensure user profile exists (server action)
 */
export const ensureProfile = async () => {
  try {
    const result = await ensureUserProfile()
    if (result.success) {
      console.log('Profile ensured:', result.profile)
      return result.profile
    } else {
      console.error('Failed to ensure profile:', result.error)
      return null
    }
  } catch (error) {
    console.error('Error ensuring profile:', error)
    return null
  }
}

/**
 * Example: Get user profile (server action)
 */
export const getProfile = async () => {
  try {
    const result = await getUserProfile()
    if (result.success) {
      return result.profile
    } else {
      console.error('Failed to get profile:', result.error)
      return null
    }
  } catch (error) {
    console.error('Error getting profile:', error)
    return null
  }
}

/**
 * Example: Update user profile (server action)
 */
export const updateProfile = async (updates: {
  display_name?: string
  avatar_url?: string
  parish?: string
}) => {
  try {
    const result = await updateUserProfile(updates)
    if (result.success) {
      console.log('Profile updated:', result.profile)
      return result.profile
    } else {
      console.error('Failed to update profile:', result.error)
      return null
    }
  } catch (error) {
    console.error('Error updating profile:', error)
    return null
  }
}
