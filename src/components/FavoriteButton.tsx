"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { toggleFavorite, isListingFavorited } from "@/lib/actions/favorites"
import { toast } from "sonner"
import Link from "next/link"

interface FavoriteButtonProps {
  listingId: string
  variant?: "default" | "outline" | "ghost" | "link" | "destructive" | "secondary"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  showText?: boolean
}

export default function FavoriteButton({ 
  listingId, 
  variant = "outline", 
  size = "icon",
  className = "",
  showText = false
}: FavoriteButtonProps) {
  const { user, loading } = useAuth()
  const [isFavorited, setIsFavorited] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Check if listing is favorited on mount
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

  const handleToggle = async () => {
    if (!user) {
      toast.error("You must be logged in to manage favorites")
      return
    }

    setIsToggling(true)

    try {
      const result = await toggleFavorite({ listing_id: listingId })

      if (result.success) {
        setIsFavorited(result.action === 'added')
        toast.success(result.action === 'added' ? "Added to favorites" : "Removed from favorites")
      } else {
        toast.error(result.error || "Failed to update")
      }
    } catch (error) {
      console.error("Error toggling favorite:", error)
      toast.error("Something went wrong")
    } finally {
      setIsToggling(false)
    }
  }

  if (loading || isLoading) {
    return (
      <Button
        variant={variant}
        size={size}
        disabled
        className={className}
      >
        <Heart className="h-4 w-4" />
        {showText && <span className="ml-2">Loading...</span>}
      </Button>
    )
  }

  if (!user) {
    return (
      <Link href="/auth">
        <Button
          variant={variant}
          size={size}
          className={className}
        >
          <Heart className="h-4 w-4" />
          {showText && <span className="ml-2">Sign in to favorite</span>}
        </Button>
      </Link>
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleToggle}
      disabled={isToggling}
      className={`${className} ${isFavorited ? 'text-red-500 hover:text-red-600' : ''}`}
    >
      <Heart 
        className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} 
      />
      {showText && (
        <span className="ml-2">
          {isToggling ? 'Updating...' : isFavorited ? 'Favorited' : 'Add to Favorites'}
        </span>
      )}
    </Button>
  )
}
