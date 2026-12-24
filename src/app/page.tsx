import { Suspense } from "react"
import type { Metadata } from "next"
import { createClient } from "@/lib/supabase-server"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import ListingFilters from "@/components/ListingFilters"
import { formatDistanceToNow } from "date-fns"
import { buildListingsQuery, buildFavoritesQuery, sanitizeFilters, type ListingFilterParams } from "@/lib/utils"
import Link from "next/link"
import Image from "next/image"
import { Plus } from "lucide-react"
import FavoriteBadge from "@/components/FavoriteBadge"
import EmptyState from "@/components/EmptyState"
import ListingsLoadError from "@/components/ListingsLoadError"
import ShareButton from "@/components/ShareButton"
import StatusBadge from "@/components/StatusBadge"

// Filtered views (?search=, ?parish=, ...) point back to the unfiltered page.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

interface SearchParams extends ListingFilterParams {
  favorites?: string
}

interface HomePageProps {
  searchParams: Promise<SearchParams>
}

/** Returns null when loading failed, so callers can tell a failure from "no listings". */
async function getListings(searchParams: SearchParams) {
  const supabase = await createClient()
  
  // Sanitize and validate filter parameters
  const filters = sanitizeFilters(searchParams as Record<string, unknown>)
  
  // If favorites filter is active, get user's favorites
  if (searchParams.favorites === 'true') {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    // 4xx means signed out (no or expired session); anything else means auth is unreachable
    if (userError && !(userError.status && userError.status >= 400 && userError.status < 500)) {
      console.error('Error getting user for favorites:', userError)
      return null
    }

    if (userError || !user) {
      return []
    }

    const favoritesResult = await buildFavoritesQuery(supabase, {
      ...filters,
      user_id: user.id
    })

    if (favoritesResult.error) {
      console.error('Error fetching favorites:', favoritesResult.error)
      return null
    }

    // Return the listings directly
    return favoritesResult.data || []
  }

  // Regular listings query using the shared query builder
  const result = await buildListingsQuery(supabase, filters)

  if (result.error) {
    console.error('Error fetching listings:', result.error)
    console.error('Error details:', JSON.stringify(result.error, null, 2))
    return null
  }

  return result.data || []
}

function ListingCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex">
          <Skeleton className="w-40 h-32 flex-shrink-0" />
          <div className="flex-1 p-6 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ListingsList({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    }>
      <ListingsContent searchParams={searchParams} />
    </Suspense>
  )
}

async function ListingsContent({ searchParams }: { searchParams: SearchParams }) {
  const listings = await getListings(searchParams)

  if (!listings) {
    return <ListingsLoadError />
  }

  if (listings.length === 0) {
    const hasFilters = searchParams.search || searchParams.listing_type || searchParams.parish || searchParams.min_price || searchParams.max_price
    
    if (hasFilters) {
      return (
        <EmptyState
          icon="filter"
          title="No results found"
          description="Try adjusting your filters or search terms to find more listings."
        />
      )
    }
    
    return (
      <EmptyState
        icon="search"
        title="No listings yet"
        description="Be the first to create a listing and help others find the parts they need."
      />
    )
  }

  return (
    <div className="space-y-6">
      {listings.map((listing) => (
        <Link key={listing.id} href={`/listings/${listing.id}`} className="block group cursor-pointer">
          <div className="flex gap-6 p-6 border border-gray-100 rounded-lg hover:border-gray-300 hover:shadow-lg hover:shadow-gray-100 transition-all duration-300 relative group-hover:scale-[1.02] group-hover:-translate-y-1">
            <FavoriteBadge listingId={listing.id} />
            
            {/* Image */}
            <div className="w-32 h-32 relative flex-shrink-0 rounded-md overflow-hidden group-hover:scale-105 transition-transform duration-300">
              {listing.images && Array.isArray(listing.images) && listing.images.length > 0 ? (
                <Image
                  src={listing.images[0] as string}
                  alt={listing.title}
                  fill
                  className="object-cover group-hover:brightness-110 transition-all duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors duration-300">
                  <span className="text-gray-400 text-sm group-hover:text-gray-500 transition-colors duration-300">No image</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 pr-4">
                  <h3 className="font-medium text-lg mb-2 line-clamp-2 group-hover:text-gray-900 group-hover:scale-[1.01] transition-all duration-300">
                    {listing.title}
                  </h3>
                  <p className="text-gray-600 line-clamp-2 mb-3">
                    {listing.description || 'No description provided.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    listing.listing_type === 'have' ? 'badge-have' : 'badge-need'
                  }`}>
                    {listing.listing_type === 'have' ? 'I Have' : 'I Need'}
                  </span>
                  <StatusBadge status={listing.status} className="text-xs" />
                  <ShareButton
                    listingTitle={listing.title}
                    listingUrl={`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/listings/${listing.id}`}
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  {listing.price && (
                    <span className="font-semibold text-lg text-gray-900">
                      {listing.currency} {listing.price.toLocaleString()}
                    </span>
                  )}
                  {listing.parish && (
                    <span className="text-gray-500 text-sm">📍 {listing.parish}</span>
                  )}
                </div>
                <span className="text-sm text-gray-400">
                  {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default async function Home({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams

  return (
    <div>
      {/* Hero Section */}
      <div className="text-center space-y-6 mb-12">
        <h1 className="text-3xl font-semibold text-gray-900">
          Auto Parts Marketplace
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Find and sell automotive parts with ease. Connect buyers and sellers in the automotive community.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/new">
            <Button size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Create Listing
            </Button>
          </Link>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
        <div>
          <h2 className="text-2xl font-semibold mb-2">
            {resolvedSearchParams.favorites === 'true' ? 'My Favorites' : 'Available Parts'}
          </h2>
          <p className="text-muted-foreground">
            {resolvedSearchParams.favorites === 'true' 
              ? 'Your saved auto parts listings'
              : 'Find the perfect parts for your vehicle'
            }
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-12">
        <ListingFilters searchParams={resolvedSearchParams} />
      </div>

      {/* Listings */}
      <ListingsList searchParams={resolvedSearchParams} />
    </div>
  )
}