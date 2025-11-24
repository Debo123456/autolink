"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { 
  Package, 
  Users, 
  Flag, 
  BarChart3,
  Settings,
  LogOut,
  Home,
  Share2
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { signOut } from "@/lib/supabase-browser"

export default function AdminNavbar() {
  const { user } = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <nav className="bg-white border-b shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/admin" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="font-bold text-xl text-gray-900">Admin Panel</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            <Link href="/admin">
              <Button variant="ghost" className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
            </Link>
            
            <Link href="/admin/listings">
              <Button variant="ghost" className="flex items-center space-x-2">
                <Package className="h-4 w-4" />
                <span>Listings</span>
              </Button>
            </Link>
            
            <Link href="/admin/users">
              <Button variant="ghost" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Users</span>
              </Button>
            </Link>
            
            <Link href="/admin/users/manage">
              <Button variant="ghost" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Manage Roles</span>
              </Button>
            </Link>
            
            <Link href="/admin/reports">
              <Button variant="ghost" className="flex items-center space-x-2">
                <Flag className="h-4 w-4" />
                <span>Reports</span>
              </Button>
            </Link>
            
            <Link href="/admin/social">
              <Button variant="ghost" className="flex items-center space-x-2">
                <Share2 className="h-4 w-4" />
                <span>Social Media</span>
              </Button>
            </Link>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm" className="flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>View Site</span>
              </Button>
            </Link>
            
            <div className="text-sm text-gray-600">
              {user?.email}
            </div>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleSignOut}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t py-4">
          <div className="grid grid-cols-2 gap-2">
            <Link href="/admin">
              <Button variant="ghost" className="w-full justify-start">
                <BarChart3 className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            
            <Link href="/admin/listings">
              <Button variant="ghost" className="w-full justify-start">
                <Package className="h-4 w-4 mr-2" />
                Listings
              </Button>
            </Link>
            
            <Link href="/admin/users">
              <Button variant="ghost" className="w-full justify-start">
                <Users className="h-4 w-4 mr-2" />
                Users
              </Button>
            </Link>
            
            <Link href="/admin/users/manage">
              <Button variant="ghost" className="w-full justify-start">
                <Users className="h-4 w-4 mr-2" />
                Manage Roles
              </Button>
            </Link>
            
            <Link href="/admin/reports">
              <Button variant="ghost" className="w-full justify-start">
                <Flag className="h-4 w-4 mr-2" />
                Reports
              </Button>
            </Link>
            
            <Link href="/admin/social">
              <Button variant="ghost" className="w-full justify-start">
                <Share2 className="h-4 w-4 mr-2" />
                Social Media
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
