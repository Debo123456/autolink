"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  LogOut, 
  Plus, 
  Menu,
  Heart,
  Package,
  Shield
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useAdmin } from "@/hooks/use-admin"
import { signOut } from "@/lib/supabase-browser"

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const { user, loading } = useAuth()
  const { isAdmin } = useAdmin()
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // Navigate to home page with search query
      router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery("") // Clear search input after search
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">A</span>
            </div>
            <span className="font-bold text-xl">Autoparts</span>
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full flex">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search parts, brands, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-r-none"
              />
              <Button 
                type="submit" 
                size="sm" 
                className="rounded-l-none px-3"
                disabled={!searchQuery.trim()}
              >
                Search
              </Button>
            </div>
          </form>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/" className="cursor-pointer">
              <Button variant="ghost" className="hover:bg-gray-100 hover:scale-105 transition-all duration-200">Browse</Button>
            </Link>
            
            {loading ? (
              <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
            ) : user ? (
              <>
                <Link href="/new" className="cursor-pointer">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Sell
                  </Button>
                </Link>
                
                {/* User Avatar Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.user_metadata?.avatar_url} alt={user.email} />
                        <AvatarFallback>
                          {user.email?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <div className="flex items-center justify-start gap-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        <p className="font-medium">{user.user_metadata?.full_name || user.email}</p>
                        <p className="w-[200px] truncate text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/my-listings" className="flex items-center">
                        <Package className="mr-2 h-4 w-4" />
                        My Listings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/?favorites=true" className="flex items-center">
                        <Heart className="mr-2 h-4 w-4" />
                        My Favorites
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="flex items-center">
                            <Shield className="mr-2 h-4 w-4" />
                            Admin Panel
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Link href="/auth">
                <Button variant="outline">
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden pb-4">
          <form onSubmit={handleSearch}>
            <div className="relative flex">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search parts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-r-none flex-1"
              />
              <Button 
                type="submit" 
                size="sm" 
                className="rounded-l-none px-3"
                disabled={!searchQuery.trim()}
              >
                Search
              </Button>
            </div>
          </form>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t py-4 space-y-2">
            <Link href="/" className="block px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer">
              Browse Listings
            </Link>
            
            {user ? (
              <>
                <Link href="/new" className="block px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer">
                  Create Listing
                </Link>
                <Link href="/my-listings" className="block px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer">
                  My Listings
                </Link>
                <Link href="/?favorites=true" className="block px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer">
                  Favorites
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="block px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer">
                    Admin Panel
                  </Link>
                )}
                <button 
                  onClick={handleSignOut}
                  className="block w-full text-left px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link href="/auth" className="block px-4 py-2 hover:bg-muted rounded-md transition-all duration-200 hover:scale-105 cursor-pointer">
                Sign In
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
