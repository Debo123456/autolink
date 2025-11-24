"use server"

import { createClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export interface ToggleFavoriteData {
  listing_id: string
}

export async function toggleFavorite(data: ToggleFavoriteData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return {
      success: false,
      error: "You must be logged in to manage favorites"
    }
  }

  try {
    // Check if already favorited
    const { data: existingFavorite, error: checkError } = await supabase
      .from('favorites')
      .select('user_id, listing_id')
      .eq('user_id', user.id)
      .eq('listing_id', data.listing_id)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error("Error checking existing favorite:", checkError)
      return {
        success: false,
        error: "Failed to check favorite status"
      }
    }

    if (existingFavorite) {
      // Remove from favorites
      const { error: deleteError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('listing_id', data.listing_id)

      if (deleteError) {
        console.error("Error removing favorite:", deleteError)
        return {
          success: false,
          error: "Failed to remove from favorites"
        }
      }

      // Revalidate relevant pages
      revalidatePath('/listings')
      revalidatePath(`/listings/${data.listing_id}`)

      return {
        success: true,
        action: 'removed',
        message: "Removed from favorites"
      }
    } else {
      // Add to favorites
      const { error: insertError } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          listing_id: data.listing_id
        })

      if (insertError) {
        console.error("Error adding favorite:", insertError)
        return {
          success: false,
          error: "Failed to add to favorites"
        }
      }

      // Revalidate relevant pages
      revalidatePath('/listings')
      revalidatePath(`/listings/${data.listing_id}`)

      return {
        success: true,
        action: 'added',
        message: "Added to favorites"
      }
    }
  } catch (error) {
    console.error("Unexpected error toggling favorite:", error)
    return {
      success: false,
      error: "An unexpected error occurred"
    }
  }
}

export async function getUserFavorites() {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return {
      success: false,
      favorites: [],
      error: "You must be logged in to view favorites"
    }
  }

  try {
    const { data: favorites, error: favoritesError } = await supabase
      .from('favorites')
      .select(`
        id,
        created_at,
        listings!inner(
          id, title, description, listing_type, price, currency, parish, 
          make, model, year, condition, images, status, created_at, updated_at, user_id,
          profiles!inner(id, display_name, avatar_url, parish)
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (favoritesError) {
      console.error("Error fetching favorites:", favoritesError)
      return {
        success: false,
        favorites: [],
        error: "Failed to fetch favorites"
      }
    }

    return {
      success: true,
      favorites: favorites || []
    }
  } catch (error) {
    console.error("Unexpected error fetching favorites:", error)
    return {
      success: false,
      favorites: [],
      error: "An unexpected error occurred"
    }
  }
}

export async function isListingFavorited(listingId: string) {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return false
  }

  try {
    const { data: favorite, error } = await supabase
      .from('favorites')
      .select('user_id, listing_id')
      .eq('user_id', user.id)
      .eq('listing_id', listingId)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error("Error checking favorite status:", error)
      return false
    }

    return !!favorite
  } catch (error) {
    console.error("Unexpected error checking favorite:", error)
    return false
  }
}
