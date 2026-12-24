import { Suspense } from "react"
import { createClient } from "@/lib/supabase-server"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"
import Image from "next/image"
import { Plus, Edit, Trash2 } from "lucide-react"
import EmptyState from "@/components/EmptyState"
import ListingsLoadError from "@/components/ListingsLoadError"
import ShareButton from "@/components/ShareButton"
import StatusBadge from "@/components/StatusBadge"
import DeleteListingDialog from "@/components/DeleteListingDialog"
import { redirect } from "next/navigation"

interface MyListingsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

/** Returns null when loading failed, so callers can tell a failure from "no listings". */
async function getMyListings() {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    redirect('/auth')
  }

  // Get user's listings
  const { data: listings, error: listingsError } = await supabase
    .from('listings')
    .select(`
      id, title, description, listing_type, price, currency, parish, 
      make, model, year, condition, images, status, created_at, updated_at, user_id
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (listingsError) {
    console.error('Error fetching my listings:', listingsError)
    return null
  }

  return listings || []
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

function MyListingsList() {
  return (
    <Suspense fallback={
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    }>
      <MyListingsContent />
    </Suspense>
  )
}

async function MyListingsContent() {
  const listings = await getMyListings()

  if (!listings) {
    return <ListingsLoadError title="We couldn't load your listings right now" />
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        icon="package"
        title="No listings yet"
        description="You haven't created any listings yet. Start by creating your first listing to sell or request auto parts."
        action={
          <Link href="/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Listing
            </Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      {listings.map((listing) => (
        <div key={listing.id} className="flex gap-6 p-6 border border-gray-100 rounded-lg hover:border-gray-300 hover:shadow-lg hover:shadow-gray-100 transition-all duration-300 hover:scale-[1.01] hover:-translate-y-1">
          {/* Image */}
          <div className="w-32 h-32 relative flex-shrink-0 rounded-md overflow-hidden">
            {listing.images && Array.isArray(listing.images) && listing.images.length > 0 ? (
              <Image
                src={listing.images[0] as string}
                alt={listing.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                <span className="text-gray-400 text-sm">No image</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 pr-4">
                <h3 className="font-medium text-lg mb-2 line-clamp-2">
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
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-400">
                  {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
                </span>
                <div className="flex items-center space-x-1">
                  <Link href={`/listings/${listing.id}/edit`}>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <DeleteListingDialog 
                    listingId={listing.id} 
                    listingTitle={listing.title}
                  >
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </DeleteListingDialog>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default async function MyListingsPage({ searchParams }: MyListingsPageProps) {
  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
        <div>
          <h1 className="text-2xl font-semibold mb-2">My Listings</h1>
          <p className="text-muted-foreground">
            Manage your auto parts listings
          </p>
        </div>
        <Link href="/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create New Listing
          </Button>
        </Link>
      </div>

      {/* Listings */}
      <MyListingsList />
    </div>
  )
}
