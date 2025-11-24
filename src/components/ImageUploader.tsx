"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload, X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase-browser"
import { useAuth } from "@/hooks/use-auth"
import Image from "next/image"

interface ImageUploaderProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  maxImages?: number
  maxSizeMB?: number
  listingId?: string
  className?: string
}

export default function ImageUploader({
  images,
  onImagesChange,
  maxImages = 5,
  maxSizeMB = 5,
  listingId,
  className = ""
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user } = useAuth()

  const validateFile = (file: File): boolean => {
    const acceptedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    
    if (!acceptedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload JPEG, PNG, or WebP images.")
      return false
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`File size must be less than ${maxSizeMB}MB.`)
      return false
    }

    return true
  }

  const uploadToSupabase = async (file: File): Promise<string | null> => {
    if (!user) {
      toast.error("You must be signed in to upload images")
      return null
    }

    const supabase = createClient()
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const folderPath = listingId ? `user-${user.id}/${listingId}` : `user-${user.id}/temp`
    const filePath = `${folderPath}/${fileName}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('listing-images')
        .upload(filePath, file)

      if (uploadError) {
        console.error('Upload error:', uploadError)
        toast.error("Failed to upload image")
        return null
      }

      // Get public URL
      const { data } = supabase.storage
        .from('listing-images')
        .getPublicUrl(filePath)

      return data.publicUrl
    } catch (error) {
      console.error('Upload error:', error)
      toast.error("Failed to upload image")
      return null
    }
  }

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || !user) return

    const validFiles: File[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (validateFile(file)) {
        validFiles.push(file)
      }
    }

    if (validFiles.length === 0) return

    if (images.length + validFiles.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`)
      return
    }

    setIsUploading(true)

    try {
      const uploadPromises = validFiles.map(file => uploadToSupabase(file))
      const uploadedUrls = await Promise.all(uploadPromises)
      
      const successfulUrls = uploadedUrls.filter((url): url is string => url !== null)
      
      if (successfulUrls.length > 0) {
        onImagesChange([...images, ...successfulUrls])
        toast.success(`${successfulUrls.length} image(s) uploaded successfully`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error("Failed to upload images")
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    onImagesChange(newImages)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Upload Area */}
      <div
        className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          disabled={isUploading || images.length >= maxImages}
        />
        
        {isUploading ? (
          <div className="flex flex-col items-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Uploading...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <Upload className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">
                {images.length >= maxImages ? 'Maximum images reached' : 'Click or drag to upload'}
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG, WebP up to {maxSizeMB}MB each
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Image Thumbnails */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {images.map((image, index) => (
            <div key={index} className="relative group">
              <Image
                src={image}
                alt={`Upload ${index + 1}`}
                width={80}
                height={80}
                className="w-full h-20 object-cover rounded-md border"
              />
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute -top-2 -right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeImage(index)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Image Count */}
      {images.length > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          {images.length} of {maxImages} images
        </p>
      )}
    </div>
  )
}