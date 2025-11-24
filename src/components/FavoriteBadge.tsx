"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Heart } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { isListingFavorited } from "@/lib/actions/favorites"

interface FavoriteBadgeProps {
  listingId: string
  className?: string
}

export default function FavoriteBadge({ listingId, className = "" }: FavoriteBadgeProps) {
  const { user } = useAuth()
  const [isFavorited, setIsFavorited] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkFavoriteStatus = async () => {
      if (!user) {
        setIsFavorited(false)
        setIsLoading(false)
        return
      }

      try {
        const favorited = await isListingFavorited(listingId)
        setIsFavorited(favorited)
      } catch (error) {
        console.error("Error checking favorite status:", error)
        setIsFavorited(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkFavoriteStatus()
  }, [listingId, user])

  if (!user || isLoading || !isFavorited) {
    return null
  }

  return (
    <Badge 
      variant="destructive" 
      className={`absolute top-2 right-2 z-10 flex items-center gap-1 ${className}`}
    >
      <Heart className="h-3 w-3 fill-current" />
      <span className="text-xs">Favorited</span>
    </Badge>
  )
}
