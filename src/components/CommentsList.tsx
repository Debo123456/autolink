"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle } from "lucide-react"
import EmptyState from "@/components/EmptyState"
import { formatDistanceToNow } from "date-fns"
import { createClient } from "@/lib/supabase-browser"

interface CommentWithProfile {
  id: string
  message: string
  price_offer: number | null
  created_at: string
  user_id: string
  profiles: {
    id: string
    display_name: string | null
    avatar_url: string | null
  }
}

interface CommentsListProps {
  listingId: string
  initialComments: CommentWithProfile[]
}

export default function CommentsList({ listingId, initialComments }: CommentsListProps) {
  const [comments, setComments] = useState<CommentWithProfile[]>(initialComments)

  useEffect(() => {
    const supabase = createClient()

    // Subscribe to real-time updates for comments on this listing
    const channel = supabase
      .channel(`comments-${listingId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `listing_id=eq.${listingId}`
        },
        (payload) => {
          console.log('New comment received:', payload)
          
          // Fetch the full comment with profile data
          const fetchNewComment = async () => {
            try {
              const { data: newComment, error } = await supabase
                .from('comments')
                .select(`
                  id, message, price_offer, created_at, user_id,
                  profiles!inner(id, display_name, avatar_url)
                `)
                .eq('id', payload.new.id)
                .single()

              if (error) {
                console.error('Error fetching new comment:', error)
                return
              }

              // Add the new comment to the beginning of the list
              setComments(prev => [newComment as CommentWithProfile, ...prev])
            } catch (error) {
              console.error('Error processing new comment:', error)
            }
          }

          fetchNewComment()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'comments',
          filter: `listing_id=eq.${listingId}`
        },
        (payload) => {
          console.log('Comment updated:', payload)
          
          // Update the comment in the list
          setComments(prev => 
            prev.map(comment => 
              comment.id === payload.new.id 
                ? { ...comment, ...payload.new } as CommentWithProfile
                : comment
            )
          )
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'comments',
          filter: `listing_id=eq.${listingId}`
        },
        (payload) => {
          console.log('Comment deleted:', payload)
          
          // Remove the comment from the list
          setComments(prev => 
            prev.filter(comment => comment.id !== payload.old.id)
          )
        }
      )
      .subscribe()

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel)
    }
  }, [listingId])

  // Function to add a comment optimistically (called from parent)
  const addCommentOptimistically = (comment: CommentWithProfile) => {
    setComments(prev => [comment, ...prev])
  }

  // Expose the function to parent component
  useEffect(() => {
    // This is a bit of a hack, but we'll use a custom event to communicate
    // In a real app, you might want to use a context or state management library
    const handleOptimisticAdd = (event: CustomEvent) => {
      addCommentOptimistically(event.detail)
    }

    window.addEventListener('addCommentOptimistically', handleOptimisticAdd as EventListener)
    
    return () => {
      window.removeEventListener('addCommentOptimistically', handleOptimisticAdd as EventListener)
    }
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Comments ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {comments.length === 0 ? (
            <EmptyState
              icon="message"
              title="No comments yet"
              description="Be the first to ask a question or make an offer!"
              className="py-8"
            />
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex gap-3 p-4 border rounded-lg">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-medium">
                    {comment.profiles.display_name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {comment.profiles.display_name || 'Anonymous'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{comment.message}</p>
                  {comment.price_offer && (
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Offer: {comment.price_offer.toLocaleString()}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
