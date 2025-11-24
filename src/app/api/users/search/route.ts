import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase-server"
import { isSuperAdmin } from "@/lib/actions/admin"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verify user is authenticated
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    // Check if user is super admin
    const superAdminCheck = await isSuperAdmin(user.id)
    if (!superAdminCheck) {
      return NextResponse.json({ error: "Super admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ users: [] })
    }

    // Search users by display name or email
    const { data: users, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_url, parish, role')
      .or(`display_name.ilike.%${query.trim()}%,parish.ilike.%${query.trim()}%`)
      .eq('role', 'user') // Only search regular users
      .limit(10)

    if (error) {
      console.error("Error searching users:", error)
      return NextResponse.json({ error: "Failed to search users" }, { status: 500 })
    }

    // Get email addresses for the users
    const userIds = users?.map(u => u.id) || []
    const { data: authUsers } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000
    })

    const usersWithEmails = users?.map(user => {
      const authUser = authUsers?.users?.find(au => au.id === user.id)
      return {
        ...user,
        email: authUser?.email || 'No email'
      }
    }) || []

    return NextResponse.json({ users: usersWithEmails })
  } catch (error) {
    console.error("Error in user search API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
