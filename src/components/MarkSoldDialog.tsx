"use client"

import { useState } from "react"
import { updateListingStatus, type UpdateStatusData } from "@/lib/actions/listings"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CheckCircle, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface MarkSoldDialogProps {
  listingId: string
  currentStatus: string
  children?: React.ReactNode
}

export default function MarkSoldDialog({ listingId, currentStatus, children }: MarkSoldDialogProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<string>("")

  const handleStatusUpdate = async (newStatus: "active" | "sold" | "closed") => {
    setIsSubmitting(true)
    try {
      const updateData: UpdateStatusData = {
        id: listingId,
        status: newStatus,
      }

      const result = await updateListingStatus(updateData)

      if (result.success) {
        toast.success(`Listing marked as ${newStatus}`)
        setOpen(false)
        setSelectedStatus("")
      } else {
        toast.error(result.error || "Failed to update status")
      }
    } catch (error) {
      console.error("Error updating listing status:", error)
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      setSelectedStatus("")
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "sold":
        return "Mark as Sold"
      case "closed":
        return "Mark as Closed"
      case "active":
        return "Reopen Listing"
      default:
        return "Update Status"
    }
  }

  const getStatusDescription = (status: string) => {
    switch (status) {
      case "sold":
        return "Mark this listing as sold. It will be hidden from search results."
      case "closed":
        return "Close this listing. It will be hidden from search results."
      case "active":
        return "Reopen this listing. It will be visible in search results again."
      default:
        return "Update the status of this listing."
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="text-gray-600 border-gray-300">
            <CheckCircle className="mr-2 h-4 w-4" />
            {getStatusLabel(currentStatus)}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Listing Status</DialogTitle>
          <DialogDescription>
            {getStatusDescription(currentStatus)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">New Status</label>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select new status" />
              </SelectTrigger>
              <SelectContent>
                {currentStatus !== "active" && (
                  <SelectItem value="active">Active (Reopen)</SelectItem>
                )}
                {currentStatus !== "sold" && (
                  <SelectItem value="sold">Sold</SelectItem>
                )}
                {currentStatus !== "closed" && (
                  <SelectItem value="closed">Closed</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleStatusUpdate(selectedStatus as "active" | "sold" | "closed")}
              disabled={!selectedStatus || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}