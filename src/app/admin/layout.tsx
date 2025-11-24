import { redirect } from "next/navigation"
import { getCurrentUserWithProfile } from "@/lib/actions/auth"
import { isAdmin } from "@/lib/actions/admin"
import AdminNavbar from "@/components/admin/AdminNavbar"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user } = await getCurrentUserWithProfile()

  if (!user) {
    redirect("/auth")
  }

  // Check if user has admin role
  const userIsAdmin = await isAdmin(user.id)

  if (!userIsAdmin) {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
