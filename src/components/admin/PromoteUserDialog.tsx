"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  UserPlus, 
  Loader2,
  Search,
  User,
  Shield,
  Crown
} from "lucide-react"
import { toast } from "sonner"
import { promoteToAdmin } from "@/lib/actions/admin"

// Shape returned by /api/users/search
interface PromotableUser {
  id: string
  display_name: string | null
  email?: string
}

interface PromoteUserDialogProps {
  user?: PromotableUser // If user is provided, pre-fill the form
  children: React.ReactNode
}

export default function PromoteUserDialog({ user, children }: PromoteUserDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPromoting, setIsPromoting] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUser, setSelectedUser] = useState<PromotableUser | null>(user || null)
  const [selectedRole, setSelectedRole] = useState<'admin' | 'super_admin'>('admin')
  const [searchResults, setSearchResults] = useState<PromotableUser[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const response = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data.users || [])
      } else {
        setSearchResults([])
      }
    } catch (error) {
      console.error('Error searching users:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handlePromote = async () => {
    if (!selectedUser) {
      toast.error("Please select a user to promote")
      return
    }

    setIsPromoting(true)
    try {
      const result = await promoteToAdmin(selectedUser.id, selectedRole)
      
      if (result.success) {
        toast.success(result.message)
        setOpen(false)
        
        // Reset form
        setSelectedUser(null)
        setSearchQuery("")
        setSearchResults([])
        setSelectedRole('admin')
      } else {
        toast.error(result.error || "Failed to promote user")
      }
    } catch (error) {
      console.error("Error promoting user:", error)
      toast.error("Failed to promote user. Please try again.")
    } finally {
      setIsPromoting(false)
    }
  }

  const handleUserSelect = (user: PromotableUser) => {
    setSelectedUser(user)
    setSearchQuery("")
    setSearchResults([])
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <UserPlus className="h-5 w-5 mr-2" />
            Promote User to Admin
          </DialogTitle>
          <DialogDescription>
            Select a user and promote them to admin or super admin role
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* User Search */}
          <div className="space-y-2">
            <Label htmlFor="search">Search User</Label>
            <div className="flex space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleSearch} disabled={isSearching}>
                {isSearching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>
            
            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="border rounded-md max-h-40 overflow-y-auto">
                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="p-2 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                    onClick={() => handleUserSelect(user)}
                  >
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">{user.display_name || 'Unnamed User'}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected User */}
          {selectedUser && (
            <div className="p-3 bg-gray-50 rounded-md">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium">{selectedUser.display_name || 'Unnamed User'}</p>
                  <p className="text-xs text-gray-500">{selectedUser.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Role Selection */}
          <div className="space-y-2">
            <Label htmlFor="role">Admin Role</Label>
            <Select value={selectedRole} onValueChange={(value: 'admin' | 'super_admin') => setSelectedRole(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">
                  <div className="flex items-center">
                    <Shield className="h-4 w-4 mr-2 text-blue-600" />
                    Admin
                  </div>
                </SelectItem>
                <SelectItem value="super_admin">
                  <div className="flex items-center">
                    <Crown className="h-4 w-4 mr-2 text-purple-600" />
                    Super Admin
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              {selectedRole === 'admin' 
                ? 'Admin can manage listings, users, and reports'
                : 'Super Admin can manage all admins and system settings'
              }
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPromoting}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePromote}
            disabled={isPromoting || !selectedUser}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isPromoting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Promoting...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Promote User
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
