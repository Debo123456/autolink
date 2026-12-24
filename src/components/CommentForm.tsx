"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle, Send } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { addComment } from "@/lib/actions/comments"
import { toast } from "sonner"
import Link from "next/link"

interface CommentFormProps {
  listingId: string
}

export default function CommentForm({ listingId }: CommentFormProps) {
  const { user, loading } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    message: "",
    price_offer: ""
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error("You must be logged in to comment")
      return
    }

    if (!formData.message.trim()) {
      toast.error("Please enter a message")
      return
    }

    setIsSubmitting(true)

    try {
      const result = await addComment({
        listing_id: listingId,
        message: formData.message,
        price_offer: formData.price_offer ? parseFloat(formData.price_offer) : null
      })

      if (result.success) {
        toast.success("Comment added!")
        
        // Reset form
        setFormData({ message: "", price_offer: "" })
        
        // Trigger optimistic update via custom event
        if (result.comment) {
          const event = new CustomEvent('addCommentOptimistically', {
            detail: result.comment
          })
          window.dispatchEvent(event)
        }
      } else {
        toast.error(result.error || "Failed to add comment")
      }
    } catch (error) {
      console.error("Error adding comment:", error)
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return (
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Comments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-20 bg-muted animate-pulse rounded" />
            <div className="h-10 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Ask a question or make an offer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Sign in or create an account to post on this listing. Questions and offers are public.
            </p>
            <Link href="/auth">
              <Button>
                <MessageCircle className="mr-2 h-4 w-4" />
                Sign In to Ask or Offer
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Ask a question or make an offer
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="message">Your message</Label>
            <Textarea
              id="message"
              placeholder="e.g., Is this still available? Which model and year is it for?"
              aria-describedby="message-hint"
              value={formData.message}
              onChange={(e) => handleInputChange("message", e.target.value)}
              className="min-h-[100px]"
              maxLength={1000}
              required
            />
            <p id="message-hint" className="text-xs text-muted-foreground">
              Anyone viewing this listing can see your message and offer.
            </p>
            <p className="text-xs text-muted-foreground">
              {formData.message.length}/1000 characters
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price_offer">Price Offer (Optional)</Label>
              <Input
                id="price_offer"
                type="number"
                placeholder="Enter your offer amount"
                value={formData.price_offer}
                onChange={(e) => handleInputChange("price_offer", e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div className="flex items-end">
              <Button 
                type="submit" 
                disabled={isSubmitting || !formData.message.trim()}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post Comment
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
