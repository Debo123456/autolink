"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { listingFormSchema, type ListingFormData } from "@/types/listings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import ImageUploader from "./ImageUploader"
import { useAuth } from "@/hooks/use-auth"
import { createClient } from "@/lib/supabase-browser"
import { toast } from "sonner"
// import { enqueueFacebookPost } from "@/lib/actions/facebook"

export default function ListingForm() {
  const router = useRouter()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      listing_type: 'have' as const,
      currency: 'JMD',
      images: [],
    },
  })

  const handleImageUpload = (images: string[]) => {
    setValue('images', images)
  }

  const onSubmit = async (data: ListingFormData) => {
    if (!user) {
      toast.error("You must be signed in to create a listing")
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      
      const { data: listing, error } = await supabase
        .from('listings')
        .insert({
          user_id: user.id,
          listing_type: data.listing_type,
          title: data.title,
          description: data.description || null,
          make: data.make || null,
          model: data.model || null,
          year: data.year || null,
          condition: data.condition || null,
          price: data.price || null,
          currency: data.currency,
          parish: data.parish || null,
          images: data.images,
          status: 'active',
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating listing:', error)
        toast.error("Failed to create listing")
        return
      }

      toast.success("Listing created!")
      
      // TODO: Uncomment to enable Facebook posting
      // try {
      //   await enqueueFacebookPost({
      //     listing_id: listing.id,
      //     title: data.title,
      //     description: data.description || '',
      //     price: data.price || null,
      //     currency: data.currency || 'JMD',
      //     parish: data.parish || null,
      //     listing_type: data.listing_type,
      //     images: data.images || [],
      //     listing_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/listings/${listing.id}`
      //   })
      // } catch (error) {
      //   console.error('Failed to enqueue Facebook post:', error)
      //   // Don't fail the listing creation if Facebook posting fails
      // }
      
      router.push(`/listings/${listing.id}`)
    } catch (error) {
      console.error('Error creating listing:', error)
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle>Create New Listing</CardTitle>
        <CardDescription>
          Fill out the form below to create a new listing
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Listing Type */}
          <div className="space-y-3">
            <Label>Listing Type *</Label>
            <RadioGroup
              value={watch('listing_type')}
              onValueChange={(value) => setValue('listing_type', value as 'have' | 'need')}
              className="flex flex-col space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="have" id="have" />
                <Label htmlFor="have">I Have</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="need" id="need" />
                <Label htmlFor="need">I Need</Label>
              </div>
            </RadioGroup>
            {errors.listing_type && (
              <p className="text-sm text-destructive">{errors.listing_type.message}</p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              {...register('title')}
              placeholder="Enter listing title"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe the part or what you're looking for"
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Make and Model */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="make">Make</Label>
              <Input
                id="make"
                {...register('make')}
                placeholder="e.g., Toyota, Honda"
              />
              {errors.make && (
                <p className="text-sm text-destructive">{errors.make.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                {...register('model')}
                placeholder="e.g., Corolla, Civic"
              />
              {errors.model && (
                <p className="text-sm text-destructive">{errors.model.message}</p>
              )}
            </div>
          </div>

          {/* Year and Condition */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                {...register('year')}
                placeholder="e.g., 2020"
              />
              {errors.year && (
                <p className="text-sm text-destructive">{errors.year.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="condition">Condition</Label>
              <Select
                value={watch('condition') || ''}
                onValueChange={(value) => setValue('condition', value as 'new' | 'used' | 'refurb' | undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                  <SelectItem value="refurb">Refurbished</SelectItem>
                </SelectContent>
              </Select>
              {errors.condition && (
                <p className="text-sm text-destructive">{errors.condition.message}</p>
              )}
            </div>
          </div>

          {/* Price and Currency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                {...register('price', { valueAsNumber: true })}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="text-sm text-destructive">{errors.price.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={watch('currency')}
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="JMD">JMD</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>
              {errors.currency && (
                <p className="text-sm text-destructive">{errors.currency.message}</p>
              )}
            </div>
          </div>

          {/* Parish */}
          <div className="space-y-2">
            <Label htmlFor="parish">Parish</Label>
            <Input
              id="parish"
              {...register('parish')}
              placeholder="e.g., Kingston, St. Andrew"
            />
            {errors.parish && (
              <p className="text-sm text-destructive">{errors.parish.message}</p>
            )}
          </div>

          {/* Image Uploader */}
          <div className="space-y-2">
            <Label>Images</Label>
            <ImageUploader
              images={watch('images') || []}
              onImagesChange={handleImageUpload}
              maxImages={5}
            />
            {errors.images && (
              <p className="text-sm text-destructive">{errors.images.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Creating...' : 'Create Listing'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}