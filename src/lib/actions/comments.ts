"use server"

import { createClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export interface AddCommentData {
  listing_id: string
  message: string
  price_offer?: number | null
}

export async function addComment(data: AddCommentData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return {
      success: false,
      error: "You must be logged in to add a comment"
    }
  }

  // Validate input
  if (!data.message.trim()) {
    return {
      success: false,
      error: "Message is required"
    }
  }

  if (data.message.length > 1000) {
    return {
      success: false,
      error: "Message must be less than 1000 characters"
    }
  }

  if (data.price_offer && data.price_offer < 0) {
    return {
      success: false,
      error: "Price offer must be positive"
    }
  }

  try {
    // Insert comment
    const { data: comment, error: insertError } = await supabase
      .from('comments')
      .insert({
        listing_id: data.listing_id,
        user_id: user.id,
        message: data.message.trim(),
        price_offer: data.price_offer || null
      })
      .select(`
        id, message, price_offer, created_at, user_id,
        profiles!inner(id, display_name, avatar_url)
      `)
      .single()

    if (insertError) {
      console.error("Supabase insert error:", insertError)
      return {
        success: false,
        error: "Failed to add comment. Please try again."
      }
    }

    // Revalidate the listing page to show the new comment
    revalidatePath(`/listings/${data.listing_id}`)

    return {
      success: true,
      comment: comment
    }
  } catch (error) {
    console.error("Unexpected error adding comment:", error)
    return {
      success: false,
      error: "An unexpected error occurred. Please try again."
    }
  }
}
