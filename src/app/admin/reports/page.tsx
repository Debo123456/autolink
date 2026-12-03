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
  Flag, 
  Filter, 
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  User,
  Package
} from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

interface AdminReportsPageProps {
  searchParams: {
    status?: string
    page?: string
  }
}

async function getReports(searchParams: AdminReportsPageProps["searchParams"]) {
  const supabase = await createClient()
  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  let query = supabase
    .from('reports')
    .select(`
      id, reason, created_at,
      listings!reports_listing_id_fkey(
        id, title, description, status, user_id,
        profiles!listings_user_id_fkey(id, display_name, avatar_url)
      ),
      profiles!reports_reporter_id_fkey(id, display_name, avatar_url)
    `)
    .order('created_at', { ascending: false })

  // Apply status filter if needed
  if (searchParams.status && searchParams.status !== 'all') {
    // Note: We'll filter by listing status since reports don't have their own status
    query = query.eq('listings.status', searchParams.status)
  }

  const { data: reports, error, count } = await query
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching reports:', error)
    return { reports: [], totalCount: 0, error: error.message }
  }

  return { 
    reports: reports || [], 
    totalCount: count || 0,
    error: null 
  }
}

function getReportSeverity(reason: string) {
  const lowerReason = reason.toLowerCase()
  
  if (lowerReason.includes('spam') || lowerReason.includes('scam') || lowerReason.includes('fraud')) {
    return { 
      level: 'high', 
      color: 'bg-red-100 text-red-800',
      icon: AlertTriangle,
      label: 'High Priority'
    }
  }
  
  if (lowerReason.includes('inappropriate') || lowerReason.includes('offensive') || lowerReason.includes('harassment')) {
    return { 
      level: 'medium', 
      color: 'bg-orange-100 text-orange-800',
      icon: Flag,
      label: 'Medium Priority'
    }
  }
  
  return { 
    level: 'low', 
    color: 'bg-yellow-100 text-yellow-800',
    icon: Clock,
    label: 'Low Priority'
  }
}

function getListingStatusBadge(status: string) {
  switch (status) {
    case 'active':
      return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>
    case 'sold':
      return <Badge variant="default" className="bg-blue-100 text-blue-800">Sold</Badge>
    case 'closed':
      return <Badge variant="default" className="bg-gray-100 text-gray-800">Closed</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default async function AdminReportsPage({ searchParams }: AdminReportsPageProps) {
  const resolvedSearchParams = await searchParams
  const { reports, totalCount, error } = await getReports(resolvedSearchParams)

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading reports: {error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Manage Reports</h1>
        <p className="text-gray-600 mt-2">Review and handle user reports and flags</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filter Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Listing Status</label>
              <Select defaultValue={resolvedSearchParams.status || 'all'}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active Listings</SelectItem>
                  <SelectItem value="sold">Sold Listings</SelectItem>
                  <SelectItem value="closed">Closed Listings</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Reports ({totalCount})</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <div className="text-center py-12">
              <Flag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No reports found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => {
                const severity = getReportSeverity(report.reason ?? "")
                const SeverityIcon = severity.icon
                
                return (
                  <div key={report.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Report Header */}
                        <div className="flex items-center space-x-2 mb-3">
                          <Badge className={severity.color}>
                            <SeverityIcon className="h-3 w-3 mr-1" />
                            {severity.label}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {formatDistanceToNow(new Date(report.created_at), { addSuffix: true })}
                          </span>
                        </div>

                        {/* Report Details */}
                        <div className="mb-4">
                          <h3 className="font-medium text-gray-900 mb-2">Report Reason:</h3>
                          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                            {report.reason}
                          </p>
                        </div>

                        {/* Reported Listing */}
                        <div className="mb-4">
                          <h3 className="font-medium text-gray-900 mb-2">Reported Listing:</h3>
                          <div className="bg-gray-50 p-3 rounded-md">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900 mb-1">
                                  {report.listings?.title || 'Unknown Listing'}
                                </h4>
                                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                  {report.listings?.description || 'No description available'}
                                </p>
                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                  <span>by {report.listings?.profiles?.display_name || 'Unknown User'}</span>
                                  <span>•</span>
                                  <span>{getListingStatusBadge(report.listings?.status || 'unknown')}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Reporter Info */}
                        <div className="text-sm text-gray-500">
                          Reported by: {report.profiles?.display_name || 'Anonymous User'}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col space-y-2 ml-4">
                        <Link href={`/listings/${report.listings?.id}`}>
                          <Button variant="outline" size="sm" className="w-full">
                            <Eye className="h-4 w-4 mr-1" />
                            View Listing
                          </Button>
                        </Link>
                        
                        <Button variant="outline" size="sm" className="w-full text-green-600 hover:text-green-700">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Dismiss Report
                        </Button>
                        
                        <Button variant="outline" size="sm" className="w-full text-red-600 hover:text-red-700">
                          <XCircle className="h-4 w-4 mr-1" />
                          Remove Listing
                        </Button>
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
