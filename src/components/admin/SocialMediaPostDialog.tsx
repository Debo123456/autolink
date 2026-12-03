"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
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
  Facebook, 
  Instagram, 
  Share2, 
  Loader2,
  Image as ImageIcon,
  Hash,
  Calendar,
  MapPin
} from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import { createSocialMediaPost, postToSocialMediaPlatform } from "@/lib/actions/social-media"

interface SocialMediaPostDialogProps {
  listing: {
    id: string
    title: string
    description: string | null
    make: string | null
    model: string | null
    year: string | null
    price: number | null
    currency: string
    parish: string | null
    images: unknown
  }
  children: React.ReactNode
}

export default function SocialMediaPostDialog({ listing, children }: SocialMediaPostDialogProps) {
  const [open, setOpen] = useState(false)
  const previewImage =
    Array.isArray(listing.images) && typeof listing.images[0] === "string" ? listing.images[0] : null
  const [isPosting, setIsPosting] = useState(false)
  const [selectedPlatforms, setSelectedPlatforms] = useState({
    facebook: false,
    instagram: false
  })
  const [postContent, setPostContent] = useState("")
  const [hashtags, setHashtags] = useState("")
  const [scheduledTime, setScheduledTime] = useState("")

  // Generate default post content
  const generateDefaultContent = () => {
    const price = listing.price ? `${listing.currency} ${listing.price.toLocaleString()}` : 'Price negotiable'
    const location = listing.parish ? `📍 ${listing.parish}` : ''
    const year = listing.year ? `(${listing.year})` : ''
    
    return `🚗 ${listing.title} ${year}

${listing.description}

💰 ${price}
${location}

#AutoParts #${listing.make} #${listing.model} #Jamaica #CarParts`
  }

  const handlePlatformChange = (platform: 'facebook' | 'instagram', checked: boolean) => {
    setSelectedPlatforms(prev => ({
      ...prev,
      [platform]: checked
    }))
  }

  const handlePost = async () => {
    if (!selectedPlatforms.facebook && !selectedPlatforms.instagram) {
      toast.error("Please select at least one platform")
      return
    }

    if (!postContent.trim()) {
      toast.error("Please enter post content")
      return
    }

    setIsPosting(true)

    try {
      const platforms = []
      if (selectedPlatforms.facebook) platforms.push('facebook')
      if (selectedPlatforms.instagram) platforms.push('instagram')

      const results = []

      for (const platform of platforms) {
        // Create database record
        const createResult = await createSocialMediaPost({
          listing_id: listing.id,
          platform: platform as 'facebook' | 'instagram',
          content: postContent,
          hashtags: hashtags,
          scheduled_at: scheduledTime || undefined
        })

        if (!createResult.success) {
          throw new Error(`Failed to create ${platform} post record: ${createResult.error}`)
        }

        // Post to social media platform
        const postResult = await postToSocialMediaPlatform(
          platform as 'facebook' | 'instagram',
          postContent,
          hashtags
        )

        if (postResult.success) {
          results.push({ platform, success: true })
        } else {
          results.push({ platform, success: false, error: postResult.error })
        }
      }

      const successCount = results.filter(r => r.success).length
      const failCount = results.filter(r => !r.success).length

      if (successCount > 0) {
        toast.success(`Successfully posted to ${successCount} platform(s)!`)
      }
      
      if (failCount > 0) {
        toast.error(`Failed to post to ${failCount} platform(s)`)
      }

      setOpen(false)
      
      // Reset form
      setSelectedPlatforms({ facebook: false, instagram: false })
      setPostContent("")
      setHashtags("")
      setScheduledTime("")

    } catch (error) {
      console.error("Error posting to social media:", error)
      toast.error("Failed to post to social media. Please try again.")
    } finally {
      setIsPosting(false)
    }
  }


  const handleGenerateContent = () => {
    setPostContent(generateDefaultContent())
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Share2 className="h-5 w-5 mr-2" />
            Post to Social Media
          </DialogTitle>
          <DialogDescription>
            Share this listing on your social media platforms
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Listing Preview */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-medium text-gray-900 mb-2">Listing Preview</h3>
            <div className="flex space-x-3">
              <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                {previewImage ? (
                  <Image
                    src={previewImage}
                    alt={listing.title}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 truncate">{listing.title}</h4>
                <p className="text-sm text-gray-600 line-clamp-2">{listing.description}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-sm font-medium text-gray-900">
                    {listing.price ? `${listing.currency} ${listing.price.toLocaleString()}` : 'Price negotiable'}
                  </span>
                  {listing.parish && (
                    <>
                      <span className="text-gray-400">•</span>
                      <span className="text-sm text-gray-600 flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {listing.parish}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Platform Selection */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Select Platforms</Label>
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="facebook"
                  checked={selectedPlatforms.facebook}
                  onCheckedChange={(checked) => handlePlatformChange('facebook', checked as boolean)}
                />
                <Label htmlFor="facebook" className="flex items-center space-x-2 cursor-pointer">
                  <Facebook className="h-4 w-4 text-blue-600" />
                  <span>Facebook</span>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="instagram"
                  checked={selectedPlatforms.instagram}
                  onCheckedChange={(checked) => handlePlatformChange('instagram', checked as boolean)}
                />
                <Label htmlFor="instagram" className="flex items-center space-x-2 cursor-pointer">
                  <Instagram className="h-4 w-4 text-pink-600" />
                  <span>Instagram</span>
                </Label>
              </div>
            </div>
          </div>

          {/* Post Content */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="content" className="text-base font-medium">Post Content</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateContent}
              >
                Generate Content
              </Button>
            </div>
            <Textarea
              id="content"
              placeholder="Write your post content here..."
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              className="min-h-[120px]"
            />
            <div className="text-sm text-gray-500">
              {postContent.length} characters
            </div>
          </div>

          {/* Hashtags */}
          <div className="space-y-2">
            <Label htmlFor="hashtags" className="text-base font-medium flex items-center">
              <Hash className="h-4 w-4 mr-1" />
              Additional Hashtags
            </Label>
            <Input
              id="hashtags"
              placeholder="#AutoParts #Jamaica #CarParts"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
            />
            <div className="text-sm text-gray-500">
              Separate hashtags with spaces
            </div>
          </div>

          {/* Scheduling */}
          <div className="space-y-2">
            <Label htmlFor="schedule" className="text-base font-medium flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              Schedule Post (Optional)
            </Label>
            <Input
              id="schedule"
              type="datetime-local"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
            />
            <div className="text-sm text-gray-500">
              Leave empty to post immediately
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPosting}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePost}
            disabled={isPosting || (!selectedPlatforms.facebook && !selectedPlatforms.instagram)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isPosting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Posting...
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 mr-2" />
                Post to Social Media
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
