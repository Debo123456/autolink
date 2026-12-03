import { createClient } from "@/lib/supabase-server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  Twitter,
  Linkedin,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Trash2,
  Eye
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { formatDistanceToNow } from "date-fns"
import type { SocialPlatform, SocialPostStatus } from "@/types/database"
import { deleteSocialMediaPost } from "@/lib/actions/social-media"

interface SocialMediaHistoryPageProps {
  searchParams: {
    platform?: string
    status?: string
    page?: string
  }
}

async function getSocialMediaPosts(searchParams: SocialMediaHistoryPageProps["searchParams"]) {
  const supabase = await createClient()
  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  let query = supabase
    .from('social_media_posts')
    .select(`
      *,
      listings!social_media_posts_listing_id_fkey(
        id, title, description, images, status
      )
    `)
    .order('created_at', { ascending: false })

  // Apply filters
  if (searchParams.platform && searchParams.platform !== 'all') {
    query = query.eq('platform', searchParams.platform as SocialPlatform)
  }

  if (searchParams.status && searchParams.status !== 'all') {
    query = query.eq('status', searchParams.status as SocialPostStatus)
  }

  const { data: posts, error, count } = await query
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching social media posts:', error)
    return { posts: [], totalCount: 0, error: error.message }
  }

  return { 
    posts: posts || [], 
    totalCount: count || 0,
    error: null 
  }
}

function getPlatformIcon(platform: string) {
  switch (platform) {
    case 'facebook':
      return <Facebook className="h-4 w-4 text-blue-600" />
    case 'instagram':
      return <Instagram className="h-4 w-4 text-pink-600" />
    case 'twitter':
      return <Twitter className="h-4 w-4 text-blue-400" />
    case 'linkedin':
      return <Linkedin className="h-4 w-4 text-blue-700" />
    default:
      return <div className="h-4 w-4 bg-gray-400 rounded" />
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'posted':
      return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Posted</Badge>
    case 'pending':
      return <Badge variant="default" className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
    case 'scheduled':
      return <Badge variant="default" className="bg-blue-100 text-blue-800"><Calendar className="h-3 w-3 mr-1" />Scheduled</Badge>
    case 'failed':
      return <Badge variant="default" className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default async function SocialMediaHistoryPage({ searchParams }: SocialMediaHistoryPageProps) {
  const resolvedSearchParams = await searchParams
  const { posts, totalCount, error } = await getSocialMediaPosts(resolvedSearchParams)

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading social media posts: {error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Social Media Posting History</h1>
        <p className="text-gray-600 mt-2">View and manage all social media posts</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Filter Posts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Platform</label>
              <Select defaultValue={resolvedSearchParams.platform || 'all'}>
                <SelectTrigger>
                  <SelectValue placeholder="All platforms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select defaultValue={resolvedSearchParams.status || 'all'}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="posted">Posted</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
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

      {/* Posts List */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Posts ({totalCount})</CardTitle>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No social media posts found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex space-x-4 flex-1">
                      {/* Platform Icon */}
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        {getPlatformIcon(post.platform)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium text-gray-900 truncate">
                            {post.listings?.title || 'Unknown Listing'}
                          </h3>
                          <div className="flex items-center space-x-2 ml-4">
                            {getStatusBadge(post.status ?? 'pending')}
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2 line-clamp-3">
                          {post.content}
                        </p>
                        
                        {post.hashtags && (
                          <p className="text-sm text-blue-600 mb-2">
                            {post.hashtags}
                          </p>
                        )}
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Created {post.created_at ? formatDistanceToNow(new Date(post.created_at), { addSuffix: true }) : '—'}
                          </span>
                          {post.posted_at && (
                            <>
                              <span>•</span>
                              <span className="flex items-center">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Posted {formatDistanceToNow(new Date(post.posted_at), { addSuffix: true })}
                              </span>
                            </>
                          )}
                          {post.scheduled_at && post.status === 'scheduled' && (
                            <>
                              <span>•</span>
                              <span className="flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                Scheduled for {new Date(post.scheduled_at).toLocaleString()}
                              </span>
                            </>
                          )}
                        </div>

                        {post.error_message && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                            <AlertCircle className="h-4 w-4 inline mr-1" />
                            {post.error_message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      {post.listings && (
                        <Link href={`/listings/${post.listings.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      )}
                      
                      <form action={async () => {
                        'use server'
                        await deleteSocialMediaPost(post.id)
                      }}>
                        <Button 
                          type="submit"
                          variant="outline" 
                          size="sm" 
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
