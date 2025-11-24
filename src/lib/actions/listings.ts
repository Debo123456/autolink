"use server"

import { createClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const updateListingSchema = z.object({
  id: z.string().min(1, "Listing ID is required"),
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().max(2000, "Description must be less than 2000 characters").optional(),
  listing_type: z.enum(["have", "need"]),
  make: z.string().max(100, "Make must be less than 100 characters").optional(),
  model: z.string().max(100, "Model must be less than 100 characters").optional(),
  year: z.string().max(4, "Year must be 4 digits").optional(),
  condition: z.enum(["new", "used", "refurb"]).optional(),
  price: z.number().min(0, "Price must be positive").optional(),
  currency: z.string().max(10, "Currency must be less than 10 characters").optional(),
  parish: z.string().max(100, "Parish must be less than 100 characters").optional(),
  images: z.array(z.string()).optional(),
})

const updateStatusSchema = z.object({
  id: z.string().min(1, "Listing ID is required"),
  status: z.enum(["active", "sold", "closed"]),
})

export interface UpdateListingData {
  id: string
  title: string
  description?: string | null
  listing_type: "have" | "need"
  make?: string | null
  model?: string | null
  year?: string | null
  condition?: "new" | "used" | "refurb" | null
  price?: number | null
  currency?: string
  parish?: string | null
  images?: string[] | null
}

export interface UpdateStatusData {
  id: string
  status: "active" | "sold" | "closed"
}

export async function updateListing(data: UpdateListingData) {
  const supabase = await createClient()

  console.log('updateListing called with data:', data)

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Validate input
  const parsed = updateListingSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Validation error:', parsed.error.issues)
    return { success: false, error: parsed.error.issues.map(e => e.message).join(', ') }
  }

  // Check if user owns the listing
  const { data: listing, error: fetchError } = await supabase
    .from('listings')
    .select('user_id')
    .eq('id', data.id)
    .single()

  if (fetchError || !listing) {
    return { success: false, error: "Listing not found" }
  }

  if (listing.user_id !== user.id) {
    return { success: false, error: "You can only edit your own listings" }
  }

  // Update the listing
  const { data: updatedListing, error } = await supabase
    .from('listings')
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
      listing_type: parsed.data.listing_type,
      make: parsed.data.make || null,
      model: parsed.data.model || null,
      year: parsed.data.year || null,
      condition: parsed.data.condition || null,
      price: parsed.data.price || null,
      currency: parsed.data.currency || 'JMD',
      parish: parsed.data.parish || null,
      images: parsed.data.images || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', data.id)
    .select()
    .single()

  if (error) {
    console.error("Error updating listing:", error)
    return { success: false, error: error.message }
  }

  revalidatePath(`/listings/${data.id}`)
  revalidatePath('/listings')
  return { success: true, listing: updatedListing }
}

export async function updateListingStatus(data: UpdateStatusData) {
  const supabase = await createClient()

  console.log('updateListingStatus called with data:', data)

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Validate input
  const parsed = updateStatusSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Validation error:', parsed.error.issues)
    return { success: false, error: parsed.error.issues.map(e => e.message).join(', ') }
  }

  // Check if user owns the listing
  const { data: listing, error: fetchError } = await supabase
    .from('listings')
    .select('user_id, status')
    .eq('id', data.id)
    .single()

  if (fetchError || !listing) {
    return { success: false, error: "Listing not found" }
  }

  if (listing.user_id !== user.id) {
    return { success: false, error: "You can only update your own listings" }
  }

  // Update the listing status
  const { data: updatedListing, error } = await supabase
    .from('listings')
    .update({
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', data.id)
    .select()
    .single()

  if (error) {
    console.error("Error updating listing status:", error)
    return { success: false, error: error.message }
  }

  revalidatePath(`/listings/${data.id}`)
  revalidatePath('/listings')
  return { success: true, listing: updatedListing }
}

export async function getListingById(id: string) {
  const supabase = await createClient()

  const { data: listing, error } = await supabase
    .from('listings')
    .select(`
      id,
      title,
      description,
      listing_type,
      make,
      model,
      year,
      condition,
      price,
      currency,
      parish,
      images,
      status,
      created_at,
      updated_at,
      user_id
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error("Error fetching listing:", error)
    return { success: false, error: error.message }
  }

  return { success: true, listing }
}

export async function deleteListing(listingId: string) {
  const supabase = await createClient()

  console.log('deleteListing called with ID:', listingId)

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Validate input
  if (!listingId || listingId.trim() === '') {
    return { success: false, error: "Listing ID is required" }
  }

  // Check if user owns the listing
  const { data: listing, error: fetchError } = await supabase
    .from('listings')
    .select('user_id')
    .eq('id', listingId)
    .single()

  if (fetchError || !listing) {
    return { success: false, error: "Listing not found" }
  }

  if (listing.user_id !== user.id) {
    return { success: false, error: "You can only delete your own listings" }
  }

  // Delete the listing
  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('id', listingId)

  if (error) {
    console.error("Error deleting listing:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/my-listings')
  revalidatePath('/listings')
  revalidatePath('/')
  return { success: true }
}