"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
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
  UserMinus, 
  Loader2,
  AlertTriangle,
  Shield,
  Crown
} from "lucide-react"
import { toast } from "sonner"
import { demoteAdmin } from "@/lib/actions/admin"

interface DemoteAdminDialogProps {
  user: {
    id: string
    display_name: string | null
    role: string | null
  }
  children: React.ReactNode
}

export default function DemoteAdminDialog({ user, children }: DemoteAdminDialogProps) {
  const [open, setOpen] = useState(false)
  const [isDemoting, setIsDemoting] = useState(false)

  const handleDemote = async () => {
    setIsDemoting(true)
    try {
      const result = await demoteAdmin(user.id)
      
      if (result.success) {
        toast.success(result.message)
        setOpen(false)
      } else {
        toast.error(result.error || "Failed to demote admin")
      }
    } catch (error) {
      console.error("Error demoting admin:", error)
      toast.error("Failed to demote admin. Please try again.")
    } finally {
      setIsDemoting(false)
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Crown className="h-4 w-4 text-purple-600" />
      case 'admin':
        return <Shield className="h-4 w-4 text-blue-600" />
      default:
        return <Shield className="h-4 w-4 text-gray-400" />
    }
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'Super Admin'
      case 'admin':
        return 'Admin'
      default:
        return 'User'
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <UserMinus className="h-5 w-5 mr-2" />
            Demote Admin
          </DialogTitle>
          <DialogDescription>
            Remove admin privileges from this user
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Warning */}
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-yellow-800">Warning</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  This action will remove all admin privileges from the user. They will become a regular user and lose access to admin features.
                </p>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 bg-gray-50 rounded-md">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">
                  {user.display_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">
                  {user.display_name || 'Unnamed User'}
                </h3>
                <div className="flex items-center space-x-2 mt-1">
                  {getRoleIcon(user.role ?? "user")}
                  <span className="text-sm text-gray-600">
                    Current: {getRoleName(user.role ?? "user")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Confirmation */}
          <div className="text-sm text-gray-600">
            <p>Are you sure you want to demote this user?</p>
            <p className="mt-1">
              They will be changed from <strong>{getRoleName(user.role ?? "user")}</strong> to <strong>User</strong>.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isDemoting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDemote}
            disabled={isDemoting}
            variant="destructive"
          >
            {isDemoting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Demoting...
              </>
            ) : (
              <>
                <UserMinus className="h-4 w-4 mr-2" />
                Demote to User
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
