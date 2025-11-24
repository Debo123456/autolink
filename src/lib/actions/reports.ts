"use server"

import { createClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export interface SubmitReportData {
  listing_id: string
  reason: string
}

export async function submitReport(data: SubmitReportData) {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    return { success: false, error: "You must be logged in to submit a report." }
  }

  if (!data.reason.trim()) {
    return { success: false, error: "Please provide a reason for the report." }
  }

  try {
    const { data: report, error } = await supabase
      .from('reports')
      .insert({
        listing_id: data.listing_id,
        user_id: user.id,
        reason: data.reason.trim(),
        status: 'pending'
      })
      .select()
      .single()

    if (error) {
      console.error("Error submitting report:", error)
      return { success: false, error: error.message }
    }

    revalidatePath(`/listings/${data.listing_id}`)
    return { success: true, report: report }
  } catch (error) {
    console.error("Unexpected error submitting report:", error)
    return { success: false, error: "An unexpected error occurred." }
  }
}
