"use client"

import Link from "next/link"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Share2 } from "lucide-react"
import { useState } from "react"

interface ListingCardProps {
  id: string
  title: string
  price: number
  condition: string
  location: string
  image: string
  createdAt: string
  seller?: {
    name: string
    rating: number
  }
  isFavorite?: boolean
  onToggleFavorite?: (id: string) => void
}

export default function ListingCard({
  id,
  title,
  price,
  condition,
  location,
  image,
  createdAt,
  seller,
  isFavorite = false,
  onToggleFavorite
}: ListingCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onToggleFavorite?.(id)
  }

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // TODO: Implement share functionality
    navigator.clipboard.writeText(window.location.origin + `/listings/${id}`)
  }

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-all duration-200 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/listings/${id}`}>
        <CardContent className="p-0">
          {/* Image */}
          <div className="relative">
            <Image
              src={image}
              alt={title}
              width={400}
              height={300}
              className="w-full h-48 object-cover transition-transform duration-200 group-hover:scale-105"
            />
            <Badge 
              variant={condition === "New" ? "default" : "secondary"}
              className="absolute top-2 right-2"
            >
              {condition}
            </Badge>
            
            {/* Action Buttons */}
            <div className={`absolute top-2 left-2 flex gap-2 transition-opacity duration-200 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}>
              <Button
                size="icon"
                variant="secondary"
                className="h-8 w-8 bg-background/80 hover:bg-background"
                onClick={handleToggleFavorite}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                className="h-8 w-8 bg-background/80 hover:bg-background"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 space-y-3">
            <div>
              <h3 className="font-semibold text-lg mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                {title}
              </h3>
              <p className="text-2xl font-bold text-primary">
                ${price.toLocaleString()}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <span className="mr-1">📍</span>
                {location}
              </div>
              
              {seller && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="mr-1">👤</span>
                  {seller.name}
                  <span className="ml-2 text-xs">⭐ {seller.rating}</span>
                </div>
              )}
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Listed {new Date(createdAt).toLocaleDateString()}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MessageCircle className="mr-1 h-3 w-3" />
                  Contact
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
