import { Suspense } from "react"
import { createClient } from "@/lib/supabase-server"
import { getListingById } from "@/lib/actions/listings"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Save, X } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import EditListingForm from "@/components/EditListingForm"

interface EditListingPageProps {
  params: Promise<{ id: string }>
}

async function getListingData(listingId: string) {
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    redirect('/auth')
  }

  // Get listing data
  const result = await getListingById(listingId)
  
  if (!result.success || !result.listing) {
    redirect('/my-listings')
  }

  // Check if user owns the listing
  if (result.listing.user_id !== user.id) {
    redirect('/my-listings')
  }

  return result.listing
}

function EditListingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-24" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function EditListingContent({ listingId }: { listingId: string }) {
  return (
    <Suspense fallback={<EditListingSkeleton />}>
      <EditListingFormWrapper listingId={listingId} />
    </Suspense>
  )
}

async function EditListingFormWrapper({ listingId }: { listingId: string }) {
  const listing = await getListingData(listingId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/my-listings">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold">Edit Listing</h1>
          <p className="text-muted-foreground">
            Update your listing details
          </p>
        </div>
      </div>

      {/* Edit Form */}
      <EditListingForm listing={listing} />
    </div>
  )
}

export default async function EditListingPage({ params }: EditListingPageProps) {
  const { id } = await params

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <EditListingContent listingId={id} />
    </div>
  )
}
