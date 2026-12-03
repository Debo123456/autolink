import { createClient } from "@/lib/supabase-server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Search, 
  Filter, 
  MoreHorizontal,
  User,
  Mail,
  Calendar,
  Package,
  MessageSquare,
  Flag,
  Shield,
  ShieldOff
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface AdminUsersPageProps {
  searchParams: {
    search?: string
    page?: string
  }
}

async function getUsers(searchParams: AdminUsersPageProps["searchParams"]) {
  const supabase = await createClient()
  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  let query = supabase
    .from('profiles')
    .select(`
      id, display_name, avatar_url, parish, created_at,
      listings(count),
      comments(count),
      reports(count)
    `)
    .order('created_at', { ascending: false })

  // Apply search filter
  if (searchParams.search?.trim()) {
    query = query.or(`display_name.ilike.%${searchParams.search.trim()}%,parish.ilike.%${searchParams.search.trim()}%`)
  }

  const { data: users, error, count } = await query
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching users:', error)
    return { users: [], totalCount: 0, error: error.message }
  }

  return { 
    users: users || [], 
    totalCount: count || 0,
    error: null 
  }
}

// Embedded count aggregates from the profiles query, e.g. listings(count)
interface UserCounts {
  listings?: { count: number }[]
  comments?: { count: number }[]
  reports?: { count: number }[]
}

function getUserStats(user: UserCounts) {
  const listingsCount = user.listings?.[0]?.count || 0
  const commentsCount = user.comments?.[0]?.count || 0
  const reportsCount = user.reports?.[0]?.count || 0
  
  return { listingsCount, commentsCount, reportsCount }
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const resolvedSearchParams = await searchParams
  const { users, totalCount, error } = await getUsers(resolvedSearchParams)

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading users: {error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
        <p className="text-gray-600 mt-2">View and manage user accounts and activity</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Search Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by name or parish..."
                  defaultValue={resolvedSearchParams.search || ''}
                  className="pl-10"
                />
              </div>
            </div>
            <Button>
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({totalCount})</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No users found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => {
                const stats = getUserStats(user)
                return (
                  <div key={user.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {/* Avatar */}
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={user.avatar_url ?? undefined} alt={user.display_name ?? "User"} />
                          <AvatarFallback>
                            {user.display_name?.charAt(0)?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>

                        {/* User Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-medium text-gray-900 truncate">
                              {user.display_name || 'Unnamed User'}
                            </h3>
                            <Badge variant="outline" className="text-xs">
                              {user.parish || 'No location'}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                            <span className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              Joined {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          
                          {/* Stats */}
                          <div className="flex items-center space-x-6 text-sm">
                            <div className="flex items-center text-gray-600">
                              <Package className="h-4 w-4 mr-1" />
                              {stats.listingsCount} listings
                            </div>
                            <div className="flex items-center text-gray-600">
                              <MessageSquare className="h-4 w-4 mr-1" />
                              {stats.commentsCount} comments
                            </div>
                            {stats.reportsCount > 0 && (
                              <div className="flex items-center text-red-600">
                                <Flag className="h-4 w-4 mr-1" />
                                {stats.reportsCount} reports
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          <User className="h-4 w-4 mr-1" />
                          View Profile
                        </Button>
                        
                        <Button variant="outline" size="sm">
                          <Package className="h-4 w-4 mr-1" />
                          Listings
                        </Button>
                        
                        {stats.reportsCount > 0 ? (
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            <Flag className="h-4 w-4 mr-1" />
                            Review Reports
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" className="text-gray-400">
                            <Shield className="h-4 w-4 mr-1" />
                            No Issues
                          </Button>
                        )}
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
