import { createClient } from "@/lib/supabase-server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Package, 
  Users, 
  MessageSquare, 
  Flag, 
  TrendingUp,
  DollarSign,
  Eye,
  Heart
} from "lucide-react"

async function getAdminStats() {
  const supabase = await createClient()

  // Get total listings
  const { count: totalListings } = await supabase
    .from('listings')
    .select('*', { count: 'exact', head: true })

  // Get active listings
  const { count: activeListings } = await supabase
    .from('listings')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active')

  // Get sold listings
  const { count: soldListings } = await supabase
    .from('listings')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'sold')

  // Get total users
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })

  // Get total comments
  const { count: totalComments } = await supabase
    .from('comments')
    .select('*', { count: 'exact', head: true })

  // Get total reports
  const { count: totalReports } = await supabase
    .from('reports')
    .select('*', { count: 'exact', head: true })

  // Get recent listings (last 7 days)
  const { count: recentListings } = await supabase
    .from('listings')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

  // Get average price
  const { data: priceData } = await supabase
    .from('listings')
    .select('price')
    .not('price', 'is', null)
    .eq('status', 'active')

  const averagePrice = priceData?.length 
    ? priceData.reduce((sum, item) => sum + (item.price || 0), 0) / priceData.length
    : 0

  return {
    totalListings: totalListings || 0,
    activeListings: activeListings || 0,
    soldListings: soldListings || 0,
    totalUsers: totalUsers || 0,
    totalComments: totalComments || 0,
    totalReports: totalReports || 0,
    recentListings: recentListings || 0,
    averagePrice: Math.round(averagePrice)
  }
}

export default async function AdminDashboard() {
  const stats = await getAdminStats()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of your auto parts marketplace</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalListings}</div>
            <p className="text-xs text-muted-foreground">
              {stats.recentListings} new this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeListings}</div>
            <p className="text-xs text-muted-foreground">
              Currently available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sold Listings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.soldListings}</div>
            <p className="text-xs text-muted-foreground">
              Successfully sold
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Registered users
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalComments}</div>
            <p className="text-xs text-muted-foreground">
              User interactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reports</CardTitle>
            <Flag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.totalReports}</div>
            <p className="text-xs text-muted-foreground">
              Items flagged
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Price</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">JMD {stats.averagePrice.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Per active listing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a 
              href="/admin/listings" 
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <Package className="h-6 w-6 mb-2" />
              <h3 className="font-medium">Manage Listings</h3>
              <p className="text-sm text-gray-600">View and moderate all listings</p>
            </a>
            
            <a 
              href="/admin/users" 
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <Users className="h-6 w-6 mb-2" />
              <h3 className="font-medium">Manage Users</h3>
              <p className="text-sm text-gray-600">View user accounts and activity</p>
            </a>
            
            <a 
              href="/admin/reports" 
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <Flag className="h-6 w-6 mb-2" />
              <h3 className="font-medium">Review Reports</h3>
              <p className="text-sm text-gray-600">Handle user reports and flags</p>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
