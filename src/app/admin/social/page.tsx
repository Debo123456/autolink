import { createClient } from "@/lib/supabase-server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Facebook, 
  Instagram, 
  Share2, 
  Calendar,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { formatDistanceToNow } from "date-fns"
import SocialMediaPostDialog from "@/components/admin/SocialMediaPostDialog"

interface AdminSocialPageProps {
  searchParams: {
    status?: string
    platform?: string
    page?: string
  }
}

async function getListingsForSocial(searchParams: AdminSocialPageProps["searchParams"]) {
  const supabase = await createClient()
  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  const query = supabase
    .from('listings')
    .select(`
      id, title, description, listing_type, price, currency, parish, 
      make, model, year, condition, images, status, created_at, updated_at, user_id,
      profiles!listings_user_id_fkey(id, display_name, avatar_url, parish)
    `)
    .eq('status', 'active') // Only show active listings for social media
    .order('created_at', { ascending: false })

  // Apply platform filter if needed
  if (searchParams.platform && searchParams.platform !== 'all') {
    // This would be based on social media posting history
    // For now, we'll show all active listings
  }

  const { data: listings, error, count } = await query
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching listings:', error)
    return { listings: [], totalCount: 0, error: error.message }
  }

  return { 
    listings: listings || [], 
    totalCount: count || 0,
    error: null 
  }
}

function getListingTypeBadge(type: string) {
  switch (type) {
    case 'have':
      return <Badge variant="outline" className="text-green-700 border-green-200">Have</Badge>
    case 'need':
      return <Badge variant="outline" className="text-blue-700 border-blue-200">Need</Badge>
    default:
      return <Badge variant="outline">{type}</Badge>
  }
}

function firstImage(images: unknown): string | null {
  return Array.isArray(images) && typeof images[0] === "string" ? images[0] : null
}

function getSocialMediaStatus(listing: unknown) {
  // This would check if the listing has been posted to social media
  // For now, we'll simulate some statuses
  const hasFacebookPost = Math.random() > 0.7
  const hasInstagramPost = Math.random() > 0.8
  
  return {
    facebook: hasFacebookPost ? 'posted' : 'not_posted',
    instagram: hasInstagramPost ? 'posted' : 'not_posted'
  }
}

export default async function AdminSocialPage({ searchParams }: AdminSocialPageProps) {
  const resolvedSearchParams = await searchParams
  const { listings, totalCount, error } = await getListingsForSocial(resolvedSearchParams)

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading listings: {error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Social Media Management</h1>
          <p className="text-gray-600 mt-2">Manage and post listings to social media platforms</p>
        </div>
        <Link href="/admin/social/history">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            View History
          </Button>
        </Link>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Facebook Posts</CardTitle>
            <Facebook className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">12</div>
            <p className="text-xs text-muted-foreground">
              +2 from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instagram Posts</CardTitle>
            <Instagram className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-pink-600">8</div>
            <p className="text-xs text-muted-foreground">
              +1 from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
            <Eye className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">2.4K</div>
            <p className="text-xs text-muted-foreground">
              +15% from last week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Share2 className="h-5 w-5 mr-2" />
            Filter Listings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Platform Status</label>
              <Select defaultValue={resolvedSearchParams.platform || 'all'}>
                <SelectTrigger>
                  <SelectValue placeholder="All platforms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="facebook">Facebook Only</SelectItem>
                  <SelectItem value="instagram">Instagram Only</SelectItem>
                  <SelectItem value="not_posted">Not Posted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Listing Type</label>
              <Select defaultValue={resolvedSearchParams.status || 'all'}>
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="have">Have</SelectItem>
                  <SelectItem value="need">Need</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button className="w-full">
                Apply Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Listings for Social Media */}
      <Card>
        <CardHeader>
          <CardTitle>Available Listings ({totalCount})</CardTitle>
        </CardHeader>
        <CardContent>
          {listings.length === 0 ? (
            <div className="text-center py-12">
              <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No listings available for social media posting</p>
            </div>
          ) : (
            <div className="space-y-4">
              {listings.map((listing) => {
                const socialStatus = getSocialMediaStatus(listing)
                const imageUrl = firstImage(listing.images)
                
                return (
                  <div key={listing.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex space-x-4 flex-1">
                        {/* Image */}
                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={listing.title}
                              width={80}
                              height={80}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Share2 className="h-8 w-8" />
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-medium text-gray-900 truncate">
                              {listing.title}
                            </h3>
                            <div className="flex items-center space-x-2 ml-4">
                              {getListingTypeBadge(listing.listing_type)}
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                            {listing.description}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                            <span>{listing.make} {listing.model} {listing.year}</span>
                            <span>•</span>
                            <span>{listing.parish}</span>
                            <span>•</span>
                            <span className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="text-sm">
                              <span className="font-medium text-gray-900">
                                {listing.price ? `${listing.currency} ${listing.price.toLocaleString()}` : 'Price not set'}
                              </span>
                            </div>
                            
                            <div className="text-sm text-gray-500">
                              by {listing.profiles?.display_name || 'Unknown User'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Social Media Status & Actions */}
                      <div className="flex flex-col space-y-2 ml-4">
                        {/* Social Media Status */}
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center space-x-1">
                            <Facebook className="h-4 w-4 text-blue-600" />
                            {socialStatus.facebook === 'posted' ? (
                              <CheckCircle className="h-3 w-3 text-green-600" />
                            ) : (
                              <Clock className="h-3 w-3 text-gray-400" />
                            )}
                          </div>
                          <div className="flex items-center space-x-1">
                            <Instagram className="h-4 w-4 text-pink-600" />
                            {socialStatus.instagram === 'posted' ? (
                              <CheckCircle className="h-3 w-3 text-green-600" />
                            ) : (
                              <Clock className="h-3 w-3 text-gray-400" />
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex space-x-2">
                          <Link href={`/listings/${listing.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          
                          <SocialMediaPostDialog listing={listing}>
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                <Share2 className="h-4 w-4 mr-1" />
                                Post to Social
                              </Button>
                          </SocialMediaPostDialog>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
