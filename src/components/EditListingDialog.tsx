"use client"

import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { listingFormSchema, type ListingFormData } from "@/types/listings"
import { updateListing, getListingById, type UpdateListingData } from "@/lib/actions/listings"
import { Json } from "@/types/database"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import ImageUploader from "./ImageUploader"
import { Edit, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface EditListingDialogProps {
  listingId: string
  children?: React.ReactNode
}

export default function EditListingDialog({ listingId, children }: EditListingDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [listing, setListing] = useState<{
    id: string
    title: string
    description: string | null
    listing_type: "have" | "need"
    make: string | null
    model: string | null
    year: string | null
    condition: string | null
    price: number | null
    currency: string
    parish: string | null
    images: Json
  } | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingFormSchema),
  })

  const watchedImages = watch("images")

  const loadListing = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await getListingById(listingId)
      if (result.success && result.listing) {
        const listingData = result.listing
        setListing(listingData)
        
        // Populate form with existing data
        setValue("title", listingData.title)
        setValue("description", listingData.description || "")
        setValue("listing_type", listingData.listing_type)
        setValue("make", listingData.make || "")
        setValue("model", listingData.model || "")
        setValue("year", listingData.year || "")
        setValue("condition", listingData.condition || "used")
        setValue("price", listingData.price || undefined)
        setValue("currency", listingData.currency || "JMD")
        setValue("parish", listingData.parish || "")
        setValue("images", Array.isArray(listingData.images) ? listingData.images as string[] : [])
      } else {
        toast.error("Failed to load listing")
        setOpen(false)
      }
    } catch (error) {
      console.error("Error loading listing:", error)
      toast.error("Failed to load listing")
      setOpen(false)
    } finally {
      setIsLoading(false)
    }
  }, [listingId, setValue])

  // Load listing data when dialog opens
  useEffect(() => {
    if (open && listingId) {
      loadListing()
    }
  }, [open, listingId, loadListing])

  const onSubmit = async (data: ListingFormData) => {
    if (!listing) return

    setIsSubmitting(true)
    try {
      const updateData: UpdateListingData = {
        id: listing.id,
        title: data.title,
        description: data.description || null,
        listing_type: data.listing_type,
        make: data.make || null,
        model: data.model || null,
        year: data.year || null,
        condition: data.condition || null,
        price: data.price || null,
        currency: data.currency || "JMD",
        parish: data.parish || null,
        images: data.images || null,
      }

      const result = await updateListing(updateData)

      if (result.success) {
        toast.success("Listing updated!")
        setOpen(false)
        reset()
      } else {
        toast.error(result.error || "Failed to update listing")
      }
    } catch (error) {
      console.error("Error updating listing:", error)
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      reset()
      setListing(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="text-gray-600 border-gray-300">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Listing</DialogTitle>
          <DialogDescription>
            Update your listing details below.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Listing Type */}
            <div className="space-y-3">
              <Label>I have / I need</Label>
              <RadioGroup
                value={watch("listing_type")}
                onValueChange={(value) => setValue("listing_type", value as "have" | "need")}
                className="flex space-x-6"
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
                <p className="text-sm text-red-600">{errors.listing_type.message}</p>
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                {...register("title")}
                placeholder="e.g., BMW Engine for Sale"
                className={errors.title ? "border-red-500" : ""}
              />
              {errors.title && (
                <p className="text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Describe the part, condition, history, etc."
                rows={4}
                className={errors.description ? "border-red-500" : ""}
              />
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Vehicle Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="make">Make</Label>
                <Input
                  id="make"
                  {...register("make")}
                  placeholder="e.g., BMW"
                  className={errors.make ? "border-red-500" : ""}
                />
                {errors.make && (
                  <p className="text-sm text-red-600">{errors.make.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  {...register("model")}
                  placeholder="e.g., 320i"
                  className={errors.model ? "border-red-500" : ""}
                />
                {errors.model && (
                  <p className="text-sm text-red-600">{errors.model.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  {...register("year")}
                  placeholder="e.g., 2018"
                  className={errors.year ? "border-red-500" : ""}
                />
                {errors.year && (
                  <p className="text-sm text-red-600">{errors.year.message}</p>
                )}
              </div>
            </div>

            {/* Condition and Price */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="condition">Condition</Label>
                <Select
                  value={watch("condition")}
                  onValueChange={(value) => setValue("condition", value as "new" | "used" | "refurb")}
                >
                  <SelectTrigger className={errors.condition ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="used">Used</SelectItem>
                    <SelectItem value="refurb">Refurbished</SelectItem>
                  </SelectContent>
                </Select>
                {errors.condition && (
                  <p className="text-sm text-red-600">{errors.condition.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (JMD)</Label>
                <Input
                  id="price"
                  type="number"
                  {...register("price", { valueAsNumber: true })}
                  placeholder="e.g., 50000"
                  className={errors.price ? "border-red-500" : ""}
                />
                {errors.price && (
                  <p className="text-sm text-red-600">{errors.price.message}</p>
                )}
              </div>
            </div>

            {/* Parish */}
            <div className="space-y-2">
              <Label htmlFor="parish">Parish</Label>
              <Input
                id="parish"
                {...register("parish")}
                placeholder="e.g., Kingston"
                className={errors.parish ? "border-red-500" : ""}
              />
              {errors.parish && (
                <p className="text-sm text-red-600">{errors.parish.message}</p>
              )}
            </div>

            {/* Images */}
            <div className="space-y-2">
              <Label>Images</Label>
              <ImageUploader
                images={watchedImages || []}
                onImagesChange={(images) => setValue("images", images)}
                maxImages={5}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Listing"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}