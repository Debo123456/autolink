import { createClient } from "@/lib/supabase-server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Search, 
  Filter, 
  UserPlus,
  Shield,
  ShieldCheck,
  UserMinus,
  Calendar,
  Package,
  MessageSquare,
  Crown
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import type { UserRole } from "@/types/database"
import PromoteUserDialog from "@/components/admin/PromoteUserDialog"
import DemoteAdminDialog from "@/components/admin/DemoteAdminDialog"

interface AdminUserManagePageProps {
  searchParams: {
    search?: string
    role?: string
    page?: string
  }
}

async function getUsersForManagement(searchParams: AdminUserManagePageProps["searchParams"]) {
  const supabase = await createClient()
  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  let query = supabase
    .from('profiles')
    .select(`
      id, display_name, avatar_url, parish, role, created_at,
      listings(count),
      comments(count)
    `)
    .order('created_at', { ascending: false })

  // Apply search filter
  if (searchParams.search?.trim()) {
    query = query.or(`display_name.ilike.%${searchParams.search.trim()}%,parish.ilike.%${searchParams.search.trim()}%`)
  }

  // Apply role filter
  if (searchParams.role && searchParams.role !== 'all') {
    query = query.eq('role', searchParams.role as UserRole)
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

function getRoleBadge(role: string) {
  switch (role) {
    case 'super_admin':
      return <Badge variant="default" className="bg-purple-100 text-purple-800"><Crown className="h-3 w-3 mr-1" />Super Admin</Badge>
    case 'admin':
      return <Badge variant="default" className="bg-blue-100 text-blue-800"><Shield className="h-3 w-3 mr-1" />Admin</Badge>
    case 'user':
      return <Badge variant="outline"><ShieldCheck className="h-3 w-3 mr-1" />User</Badge>
    default:
      return <Badge variant="outline">{role}</Badge>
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
  
  return { listingsCount, commentsCount }
}

export default async function AdminUserManagePage({ searchParams }: AdminUserManagePageProps) {
  const resolvedSearchParams = await searchParams
  const { users, totalCount, error } = await getUsersForManagement(resolvedSearchParams)

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading users: {error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Role Management</h1>
          <p className="text-gray-600 mt-2">Manage user roles and permissions</p>
        </div>
        <PromoteUserDialog>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <UserPlus className="h-4 w-4 mr-2" />
            Promote User
          </Button>
        </PromoteUserDialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filter Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by name or parish..."
                  defaultValue={resolvedSearchParams.search || ''}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Role</label>
              <Select defaultValue={resolvedSearchParams.role || 'all'}>
                <SelectTrigger>
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="user">Users</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                  <SelectItem value="super_admin">Super Admins</SelectItem>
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

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({totalCount})</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-12">
              <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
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
                            {getRoleBadge(user.role ?? 'user')}
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                            <span className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              Joined {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                            </span>
                            {user.parish && (
                              <>
                                <span>•</span>
                                <span>{user.parish}</span>
                              </>
                            )}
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
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2">
                        {user.role === 'user' ? (
                          <PromoteUserDialog user={user}>
                            <Button variant="outline" size="sm">
                              <UserPlus className="h-4 w-4 mr-1" />
                              Promote
                            </Button>
                          </PromoteUserDialog>
                        ) : (
                          <DemoteAdminDialog user={user}>
                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                              <UserMinus className="h-4 w-4 mr-1" />
                              Demote
                            </Button>
                          </DemoteAdminDialog>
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
