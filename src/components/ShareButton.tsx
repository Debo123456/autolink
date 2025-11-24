"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Share2, Copy, Smartphone, MessageCircle } from "lucide-react"
import { toast } from "sonner"

interface ShareButtonProps {
  listingTitle: string
  listingUrl: string
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
}

export default function ShareButton({ 
  listingTitle, 
  listingUrl, 
  variant = "outline",
  size = "icon",
  className = ""
}: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(listingUrl)
      toast.success("Link copied to clipboard!")
      setIsOpen(false)
    } catch (error) {
      console.error("Failed to copy link:", error)
      toast.error("Failed to copy link")
    }
  }

  const handleWebShare = async () => {
    if (!navigator.share) {
      // Fallback to copy link if Web Share API not available
      await handleCopyLink()
      return
    }

    try {
      await navigator.share({
        title: listingTitle,
        text: `Check out this auto part: ${listingTitle}`,
        url: listingUrl,
      })
      setIsOpen(false)
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error("Failed to share:", error)
        toast.error("Failed to share")
      }
    }
  }

  const handleWhatsAppShare = () => {
    const text = `Check out this auto part: ${listingTitle}\n\n${listingUrl}`
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`
    
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    setIsOpen(false)
  }

  const isWebShareSupported = typeof navigator !== 'undefined' && navigator.share

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <Share2 className="h-4 w-4" />
          {size !== "icon" && <span className="ml-2">Share</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopyLink} className="cursor-pointer">
          <Copy className="mr-2 h-4 w-4" />
          Copy Link
        </DropdownMenuItem>
        
        {isWebShareSupported && (
          <DropdownMenuItem onClick={handleWebShare} className="cursor-pointer">
            <Smartphone className="mr-2 h-4 w-4" />
            Share...
          </DropdownMenuItem>
        )}
        
        <DropdownMenuItem onClick={handleWhatsAppShare} className="cursor-pointer">
          <MessageCircle className="mr-2 h-4 w-4" />
          WhatsApp
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
