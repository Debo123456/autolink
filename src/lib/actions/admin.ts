"use server"

import { createClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

// Check if user is admin
export async function isAdmin(userId: string): Promise<boolean> {
  const supabase = await createClient()
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  if (error || !profile) return false

  return profile.role === 'admin' || profile.role === 'super_admin'
}

// Check if user is super admin
export async function isSuperAdmin(userId: string): Promise<boolean> {
  const supabase = await createClient()
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  if (error || !profile) return false

  return profile.role === 'super_admin'
}

// Get user role
export async function getUserRole(userId: string): Promise<string | null> {
  const supabase = await createClient()
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  if (error || !profile) return null

  return profile.role
}

// Admin action to delete any listing
export async function adminDeleteListing(listingId: string) {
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
  if (!listingId || listingId.trim() === '') {
    return { success: false, error: "Listing ID is required" }
  }

  // Check if listing exists
  const { data: listing, error: fetchError } = await supabase
    .from('listings')
    .select('id, title')
    .eq('id', listingId)
    .single()

  if (fetchError || !listing) {
    return { success: false, error: "Listing not found" }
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

  revalidatePath('/admin/listings')
  revalidatePath('/admin')
  revalidatePath('/')
  return { success: true, message: `Listing "${listing.title}" deleted successfully` }
}

// Admin action to update listing status
export async function adminUpdateListingStatus(listingId: string, status: 'active' | 'sold' | 'closed') {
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
  if (!listingId || listingId.trim() === '') {
    return { success: false, error: "Listing ID is required" }
  }

  if (!['active', 'sold', 'closed'].includes(status)) {
    return { success: false, error: "Invalid status" }
  }

  // Check if listing exists
  const { data: listing, error: fetchError } = await supabase
    .from('listings')
    .select('id, title')
    .eq('id', listingId)
    .single()

  if (fetchError || !listing) {
    return { success: false, error: "Listing not found" }
  }

  // Update the listing status
  const { error } = await supabase
    .from('listings')
    .update({ 
      status,
      updated_at: new Date().toISOString()
    })
    .eq('id', listingId)

  if (error) {
    console.error("Error updating listing status:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/listings')
  revalidatePath('/admin')
  revalidatePath(`/listings/${listingId}`)
  revalidatePath('/')
  return { success: true, message: `Listing "${listing.title}" status updated to ${status}` }
}

// Admin action to dismiss a report
export async function adminDismissReport(reportId: string) {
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
  if (!reportId || reportId.trim() === '') {
    return { success: false, error: "Report ID is required" }
  }

  // Check if report exists
  const { data: report, error: fetchError } = await supabase
    .from('reports')
    .select('id, reason')
    .eq('id', reportId)
    .single()

  if (fetchError || !report) {
    return { success: false, error: "Report not found" }
  }

  // Delete the report (dismissing it)
  const { error } = await supabase
    .from('reports')
    .delete()
    .eq('id', reportId)

  if (error) {
    console.error("Error dismissing report:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/reports')
  revalidatePath('/admin')
  return { success: true, message: "Report dismissed successfully" }
}

// Admin action to get user statistics
export async function adminGetUserStats(userId: string) {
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

  // Get user statistics
  const { data: userStats, error } = await supabase
    .from('profiles')
    .select(`
      id, display_name, created_at,
      listings(count),
      comments(count),
      reports(count)
    `)
    .eq('id', userId)
    .single()

  if (error) {
    console.error("Error fetching user stats:", error)
    return { success: false, error: error.message }
  }

  return { 
    success: true, 
    data: {
      ...userStats,
      listingsCount: userStats.listings?.[0]?.count || 0,
      commentsCount: userStats.comments?.[0]?.count || 0,
      reportsCount: userStats.reports?.[0]?.count || 0
    }
  }
}

// Promote user to admin (super admin only)
export async function promoteToAdmin(userId: string, role: 'admin' | 'super_admin' = 'admin') {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is super admin
  const superAdminCheck = await isSuperAdmin(user.id)
  if (!superAdminCheck) {
    return { success: false, error: "Super admin access required" }
  }

  // Validate input
  if (!userId || userId.trim() === '') {
    return { success: false, error: "User ID is required" }
  }

  if (!['admin', 'super_admin'].includes(role)) {
    return { success: false, error: "Invalid role" }
  }

  // Check if target user exists
  const { data: targetProfile, error: fetchError } = await supabase
    .from('profiles')
    .select('id, display_name, role')
    .eq('id', userId)
    .single()

  if (fetchError || !targetProfile) {
    return { success: false, error: "User not found" }
  }

  // Don't allow promoting yourself
  if (userId === user.id) {
    return { success: false, error: "Cannot promote yourself" }
  }

  // Update user role
  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)

  if (error) {
    console.error("Error promoting user to admin:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/users')
  revalidatePath('/admin')
  return { 
    success: true, 
    message: `User "${targetProfile.display_name}" promoted to ${role}` 
  }
}

// Demote admin to user (super admin only)
export async function demoteAdmin(userId: string) {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { success: false, error: "Authentication required" }
  }

  // Check if user is super admin
  const superAdminCheck = await isSuperAdmin(user.id)
  if (!superAdminCheck) {
    return { success: false, error: "Super admin access required" }
  }

  // Validate input
  if (!userId || userId.trim() === '') {
    return { success: false, error: "User ID is required" }
  }

  // Don't allow demoting yourself
  if (userId === user.id) {
    return { success: false, error: "Cannot demote yourself" }
  }

  // Check if target user exists and is admin
  const { data: targetProfile, error: fetchError } = await supabase
    .from('profiles')
    .select('id, display_name, role')
    .eq('id', userId)
    .single()

  if (fetchError || !targetProfile) {
    return { success: false, error: "User not found" }
  }

  if (targetProfile.role !== 'admin' && targetProfile.role !== 'super_admin') {
    return { success: false, error: "User is not an admin" }
  }

  // Update user role to user
  const { error } = await supabase
    .from('profiles')
    .update({ role: 'user' })
    .eq('id', userId)

  if (error) {
    console.error("Error demoting admin:", error)
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/users')
  revalidatePath('/admin')
  return { 
    success: true, 
    message: `Admin "${targetProfile.display_name}" demoted to user` 
  }
}

// Get all admin users
export async function getAdminUsers() {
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

  const { data: adminUsers, error } = await supabase
    .from('profiles')
    .select(`
      id, display_name, avatar_url, parish, role, created_at,
      listings(count),
      comments(count)
    `)
    .in('role', ['admin', 'super_admin'])
    .order('created_at', { ascending: false })

  if (error) {
    console.error("Error fetching admin users:", error)
    return { success: false, error: error.message }
  }

  return { success: true, data: adminUsers || [] }
}
