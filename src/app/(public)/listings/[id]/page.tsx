import { Suspense } from "react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase-server"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, MessageCircle, MapPin, Calendar } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { formatDistanceToNow } from "date-fns"
import { getCurrentUserWithProfile } from "@/lib/auth-utils"
import { Json } from "@/types/database"
import CommentForm from "@/components/CommentForm"
import CommentsList from "@/components/CommentsList"
import FavoriteButton from "@/components/FavoriteButton"
import ReportDialog from "@/components/ReportDialog"
import ShareButton from "@/components/ShareButton"
import EditListingDialog from "@/components/EditListingDialog"
import MarkSoldDialog from "@/components/MarkSoldDialog"
import StatusBadge from "@/components/StatusBadge"
import type { Metadata } from "next"
import { toMetaDescription } from "@/lib/site"
import { buildListingBreadcrumbJsonLd, buildListingProductJsonLd, serializeJsonLd } from "@/lib/structured-data"

interface PageProps {
  params: Promise<{ id: string }>
}

interface ListingWithProfile {
  id: string
  title: string
  description: string | null
  listing_type: 'have' | 'need'
  price: number | null
  currency: string
  parish: string | null
  make: string | null
  model: string | null
  year: string | null
  condition: string | null
  images: Json | null
  status: string
  created_at: string
  updated_at: string
  user_id: string
  profiles: {
    id: string
    display_name: string | null
    avatar_url: string | null
    parish: string | null
  }
}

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

async function getListingData(listingId: string) {
  const supabase = await createClient()

  // Fetch listing with profile
  const { data: listing, error: listingError } = await supabase
    .from('listings')
    .select(`
      id, title, description, listing_type, price, currency, parish, 
      make, model, year, condition, images, status, created_at, updated_at, user_id,
      profiles!listings_user_id_fkey(id, display_name, avatar_url, parish)
    `)
    .eq('id', listingId)
    .single()

  if (listingError || !listing) {
    return { listing: null, comments: [] }
  }

  // Fetch comments with profiles
  const { data: comments, error: commentsError } = await supabase
    .from('comments')
    .select(`
      id, message, price_offer, created_at, user_id,
      profiles!comments_user_id_fkey(id, display_name, avatar_url)
    `)
    .eq('listing_id', listingId)
    .order('created_at', { ascending: false })
    .limit(10)

  if (commentsError) {
    console.error('Error fetching comments:', commentsError)
  }

  return {
    listing: listing as ListingWithProfile,
    comments: (comments as CommentWithProfile[]) || []
  }
}

function ImageGallery({ images, title }: { images: Json | null, title: string }) {
  const imageArray = images && Array.isArray(images) ? images as string[] : []
  
  if (imageArray.length === 0) {
    return (
      <div className="w-full h-96 bg-muted flex items-center justify-center rounded-lg">
        <span className="text-muted-foreground">No images available</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative w-full h-96 rounded-lg overflow-hidden">
        <Image
          src={imageArray[0]}
          alt={title}
          fill
          className="object-cover"
        />
      </div>
      
      {/* Thumbnails */}
      {imageArray.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {imageArray.map((image, index) => (
            <Dialog key={index}>
              <DialogTrigger asChild>
                <button className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden hover:opacity-80 transition-opacity">
                  <Image
                    src={image}
                    alt={`${title} ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>{title} - Image {index + 1}</DialogTitle>
                </DialogHeader>
                <div className="relative w-full h-[70vh]">
                  <Image
                    src={image}
                    alt={`${title} ${index + 1}`}
                    fill
                    className="object-contain"
                  />
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      )}
    </div>
  )
}


function ListingDetailsContent({ 
  listing, 
  comments, 
  isOwner 
}: { 
  listing: ListingWithProfile
  comments: CommentWithProfile[]
  isOwner: boolean 
}) {
  return (
    <div className="space-y-8">
      {/* Back Button */}
      <Link href="/listings">
        <Button variant="ghost">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Listings
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <ImageGallery images={listing.images} title={listing.title} />
        </div>

        {/* Details */}
        <div className="space-y-8">
          {/* Header */}
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 text-sm font-medium rounded ${
                    listing.listing_type === 'have' ? 'badge-have' : 'badge-need'
                  }`}>
                    {listing.listing_type === 'have' ? 'I Have' : 'I Need'}
                  </span>
                  {listing.condition && (
                    <span className="px-3 py-1 text-sm font-medium rounded badge-type">
                      {listing.condition}
                    </span>
                  )}
                  <StatusBadge status={listing.status} />
                </div>
                <h1 className="text-2xl font-semibold mb-4 text-gray-900">{listing.title}</h1>
                {listing.price && (
                  <p className="text-2xl font-semibold text-gray-900 mb-4">
                    {listing.currency} {listing.price.toLocaleString()}
                  </p>
                )}
              </div>
              {isOwner && (
                <div className="flex gap-2">
                  <EditListingDialog listingId={listing.id} />
                  <MarkSoldDialog 
                    listingId={listing.id} 
                    currentStatus={listing.status}
                  />
                </div>
              )}
            </div>

            {/* Location and Date */}
            <div className="flex items-center gap-6 text-sm text-gray-500">
              {listing.parish && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {listing.parish}
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
              </div>
            </div>

            {/* Vehicle Details */}
            {(listing.make || listing.model || listing.year) && (
              <div className="grid grid-cols-3 gap-6 text-sm">
                {listing.make && (
                  <div>
                    <span className="text-gray-500">Make:</span>
                    <p className="font-medium text-gray-900">{listing.make}</p>
                  </div>
                )}
                {listing.model && (
                  <div>
                    <span className="text-gray-500">Model:</span>
                    <p className="font-medium text-gray-900">{listing.model}</p>
                  </div>
                )}
                {listing.year && (
                  <div>
                    <span className="text-gray-500">Year:</span>
                    <p className="font-medium text-gray-900">{listing.year}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button className="flex-1">
              <MessageCircle className="mr-2 h-4 w-4" />
              Contact Seller
            </Button>
            <FavoriteButton 
              listingId={listing.id}
              variant="outline"
              size="icon"
            />
            <ShareButton
              listingTitle={listing.title}
              listingUrl={`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/listings/${listing.id}`}
              variant="outline"
              size="icon"
            />
          </div>

          {/* Report Link */}
          <div className="flex justify-end">
            <ReportDialog 
              listingId={listing.id}
              listingTitle={listing.title}
            />
          </div>

          {/* Description */}
          {listing.description && (
            <div className="space-y-3">
              <h3 className="text-lg font-medium text-gray-900">Description</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {listing.description}
              </p>
            </div>
          )}

          {/* Seller Info */}
          <div className="space-y-3">
            <h3 className="text-lg font-medium text-gray-900">Seller Information</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-lg font-semibold text-gray-600">
                  {listing.profiles.display_name?.charAt(0) || 'U'}
                </span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">
                  {listing.profiles.display_name || 'Anonymous User'}
                </h3>
                <p className="text-sm text-gray-500">
                  {listing.profiles.parish && `📍 ${listing.profiles.parish}`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comment Form */}
      <CommentForm listingId={listing.id} />

      {/* Comments List with Real-time Updates */}
      <CommentsList listingId={listing.id} initialComments={comments} />
    </div>
  )
}

function ListingDetailsSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-10 w-32" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Skeleton className="h-96 w-full" />
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-20" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <div className="flex gap-3">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-10" />
          </div>
        </div>
      </div>
    </div>
  )
}

function buildListingDescription(listing: Pick<ListingWithProfile, 'description' | 'listing_type' | 'make' | 'model' | 'year' | 'condition' | 'parish' | 'price' | 'currency'>): string {
  if (listing.description && listing.description.trim()) {
    return toMetaDescription(listing.description)
  }
  const vehicle = [listing.year, listing.make, listing.model].filter(Boolean).join(' ')
  const parts = [
    listing.listing_type === 'need' ? 'Wanted' : 'For sale',
    vehicle ? `for ${vehicle}` : null,
    listing.condition ? `Condition: ${listing.condition}.` : null,
    listing.price != null ? `Price: ${listing.currency} ${listing.price.toLocaleString('en-US')}.` : null,
    listing.parish ? `Located in ${listing.parish}.` : null,
  ].filter(Boolean)
  return toMetaDescription(parts.join(' '))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: listing } = await supabase
    .from('listings')
    .select('id, title, description, listing_type, price, currency, parish, make, model, year, condition, images')
    .eq('id', id)
    .single()

  if (!listing) {
    return { title: 'Listing not found', robots: { index: false, follow: false } }
  }

  const path = `/listings/${listing.id}`
  const description = buildListingDescription(listing)
  const images = Array.isArray(listing.images)
    ? (listing.images as unknown[]).filter((src): src is string => typeof src === 'string').slice(0, 4)
    : []
  const title = listing.listing_type === 'need' ? `Wanted: ${listing.title}` : listing.title

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: path,
      title,
      description,
      images: images.map((url) => ({ url, alt: listing.title })),
    },
    twitter: {
      card: images.length > 0 ? 'summary_large_image' : 'summary',
      title,
      description,
      images,
    },
  }
}

export default async function ListingDetailsPage({ params }: PageProps) {
  const { id } = await params
  const currentUser = await getCurrentUserWithProfile()
  
  const { listing, comments } = await getListingData(id)

  if (!listing) {
    notFound()
  }

  const isOwner = currentUser.user?.id === listing.user_id

  const productJsonLd = buildListingProductJsonLd(listing)
  const jsonLd = [
    ...(productJsonLd ? [productJsonLd] : []),
    buildListingBreadcrumbJsonLd(listing),
  ]

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Suspense fallback={<ListingDetailsSkeleton />}>
          <ListingDetailsContent 
            listing={listing} 
            comments={comments} 
            isOwner={isOwner} 
          />
        </Suspense>
      </div>
    </div>
  )
}
