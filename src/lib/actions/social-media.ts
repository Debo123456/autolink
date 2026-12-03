"use server"

import { createClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"
import { isAdmin } from "./admin"
import type { Database } from "@/types/database"

export interface SocialMediaPostData {
  listing_id: string
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin'
  content: string
  hashtags?: string
  scheduled_at?: string
}

// Create a social media post record
export async function createSocialMediaPost(data: SocialMediaPostData) {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is admin
  const adminCheck = await isAdmin(user.id)
  if (!adminCheck) {
    return { success: false, error: "Admin access required" }
  }

  // Validate input
  if (!data.listing_id || !data.platform || !data.content) {
    return { success: false, error: "Missing required fields" }
  }

  // Check if listing exists
  const { data: listing, error: listingError } = await supabase
    .from('listings')
    .select('id, title')
    .eq('id', data.listing_id)
    .single()

  if (listingError || !listing) {
    return { success: false, error: "Listing not found" }
  }

  // Create social media post record
  const { data: post, error: createError } = await supabase
    .from('social_media_posts')
    .insert({
      listing_id: data.listing_id,
      platform: data.platform,
      content: data.content,
      hashtags: data.hashtags,
      scheduled_at: data.scheduled_at ? new Date(data.scheduled_at).toISOString() : null,
      status: data.scheduled_at ? 'scheduled' : 'pending'
    })
    .select()
    .single()

  if (createError) {
    console.error("Error creating social media post:", createError)
    return { success: false, error: createError.message }
  }

  revalidatePath('/admin/social')
  revalidatePath('/admin/listings')
  return { success: true, data: post }
}

// Update social media post status
export async function updateSocialMediaPostStatus(
  postId: string,
  status: 'pending' | 'posted' | 'failed' | 'scheduled',
  externalPostId?: string,
  errorMessage?: string
) {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is admin
  const adminCheck = await isAdmin(user.id)
  if (!adminCheck) {
    return { success: false, error: "Admin access required" }
  }

  // Update the post status
  const updateData: Database["public"]["Tables"]["social_media_posts"]["Update"] = {
    status,
    updated_at: new Date().toISOString()
  }

  if (status === 'posted' && externalPostId) {
    updateData.post_id = externalPostId
    updateData.posted_at = new Date().toISOString()
  }

  if (status === 'failed' && errorMessage) {
    updateData.error_message = errorMessage
  }

  const { error } = await supabase
    .from('social_media_posts')
    .update(updateData)
    .eq('id', postId)

  if (error) {
    console.error("Error updating social media post:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/social')
  revalidatePath('/admin/listings')
  return { success: true }
}

// Get social media posts for a listing
export async function getSocialMediaPosts(listingId: string) {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is admin
  const adminCheck = await isAdmin(user.id)
  if (!adminCheck) {
    return { success: false, error: "Admin access required" }
  }

  const { data: posts, error } = await supabase
    .from('social_media_posts')
    .select('*')
    .eq('listing_id', listingId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error("Error fetching social media posts:", error)
    return { success: false, error: error.message }
  }

  return { success: true, data: posts || [] }
}

// Get all social media posts with pagination
export async function getAllSocialMediaPosts(page: number = 1, limit: number = 20) {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is admin
  const adminCheck = await isAdmin(user.id)
  if (!adminCheck) {
    return { success: false, error: "Admin access required" }
  }

  const offset = (page - 1) * limit

  const { data: posts, error, count } = await supabase
    .from('social_media_posts')
    .select(`
      *,
      listings!social_media_posts_listing_id_fkey(
        id, title, description, images, status
      )
    `)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error("Error fetching social media posts:", error)
    return { success: false, error: error.message }
  }

  return { 
    success: true, 
    data: posts || [], 
    totalCount: count || 0 
  }
}

// Delete social media post
export async function deleteSocialMediaPost(postId: string) {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is admin
  const adminCheck = await isAdmin(user.id)
  if (!adminCheck) {
    return { success: false, error: "Admin access required" }
  }

  const { error } = await supabase
    .from('social_media_posts')
    .delete()
    .eq('id', postId)

  if (error) {
    console.error("Error deleting social media post:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/social')
  revalidatePath('/admin/listings')
  return { success: true }
}

// Simulate posting to social media platforms
export async function postToSocialMediaPlatform(
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin',
  content: string,
  hashtags?: string
) {
  // This is a simulation - in production, you'd integrate with actual APIs
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Simulate success/failure
    const success = Math.random() > 0.1 // 90% success rate

    if (success) {
      // Generate a fake post ID
      const postId = `${platform}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      return {
        success: true,
        data: {
          postId,
          platform,
          content,
          hashtags,
          postedAt: new Date().toISOString()
        }
      }
    } else {
      throw new Error(`Failed to post to ${platform}`)
    }
  } catch (error) {
    console.error(`Error posting to ${platform}:`, error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
