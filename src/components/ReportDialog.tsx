"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Flag, Send } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { submitReport } from "@/lib/actions/reports"
import { toast } from "sonner"
import Link from "next/link"

interface ReportDialogProps {
  listingId: string
  listingTitle: string
}

export default function ReportDialog({ listingId, listingTitle }: ReportDialogProps) {
  const { user, loading } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reason, setReason] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      toast.error("You must be logged in to submit a report.")
      return
    }

    if (!reason.trim()) {
      toast.error("Please provide a reason for the report.")
      return
    }

    setIsSubmitting(true)

    try {
      const result = await submitReport({
        listing_id: listingId,
        reason: reason.trim(),
      })

      if (result.success) {
        toast.success("Report submitted!")
        setReason("")
        setIsOpen(false)
      } else {
        toast.error(result.error || "Failed to submit")
      }
    } catch (error) {
      console.error("Error submitting report:", error)
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Button variant="ghost" size="sm" disabled className="text-muted-foreground">
        <Flag className="h-4 w-4 mr-1" />
        Report
      </Button>
    )
  }

  if (!user) {
    return (
      <Link href="/auth">
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Flag className="h-4 w-4 mr-1" />
          Report
        </Button>
      </Link>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
          <Flag className="h-4 w-4 mr-1" />
          Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5" />
            Report Listing
          </DialogTitle>
          <DialogDescription>
            Help us keep the community safe by reporting inappropriate content.
            <br />
            <span className="font-medium">&ldquo;{listingTitle}&rdquo;</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for reporting</Label>
            <Textarea
              id="reason"
              placeholder="Please describe why you're reporting this listing..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              className="min-h-[100px]"
              disabled={isSubmitting}
            />
            <p className="text-sm text-muted-foreground text-right">
              {reason.length}/500
            </p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !reason.trim()}>
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Report
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
