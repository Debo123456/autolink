"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, X } from "lucide-react"
import { type ListingFilterParams } from "@/lib/utils"

type SearchParams = ListingFilterParams

interface ListingFiltersProps {
  searchParams: SearchParams
}

export default function ListingFilters({ searchParams }: ListingFiltersProps) {
  const router = useRouter()
  
  const [filters, setFilters] = useState({
    search: searchParams.search || '',
    listing_type: searchParams.listing_type || '',
    parish: searchParams.parish || '',
    condition: searchParams.condition || '',
    min_price: searchParams.min_price || '',
    max_price: searchParams.max_price || '',
  })

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    const updated = { ...filters, ...newFilters }
    setFilters(updated)
    
    // Update URL with new filters
    const params = new URLSearchParams()
    
    Object.entries(updated).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      }
    })
    
    const queryString = params.toString()
    const newUrl = queryString ? `?${queryString}` : '/listings'
    router.push(newUrl)
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      listing_type: '',
      parish: '',
      condition: '',
      min_price: '',
      max_price: '',
    })
    router.push('/listings')
  }

  const activeFiltersCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        {/* Search */}
        <div className="flex-1 min-w-0 w-full lg:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search parts, brands, or locations..."
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              className="pl-10 bg-white border-gray-300"
            />
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap gap-4 items-center">
          {/* Listing Type */}
          <div className="flex gap-2">
            <Select
              value={filters.listing_type || undefined}
              onValueChange={(value) => updateFilters({ listing_type: value as 'have' | 'need' })}
            >
              <SelectTrigger className="w-32 bg-white border-gray-300">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="have">I Have</SelectItem>
                <SelectItem value="need">I Need</SelectItem>
              </SelectContent>
            </Select>
            {filters.listing_type && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => updateFilters({ listing_type: '' })}
                className="h-9 w-8 p-0 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Parish */}
          <Input
            placeholder="Parish"
            value={filters.parish}
            onChange={(e) => updateFilters({ parish: e.target.value })}
            className="w-32 bg-white border-gray-300"
          />

          {/* Condition */}
          <div className="flex gap-2">
            <Select
              value={filters.condition || undefined}
              onValueChange={(value) => updateFilters({ condition: value })}
            >
              <SelectTrigger className="w-32 bg-white border-gray-300">
                <SelectValue placeholder="Condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="used">Used</SelectItem>
                <SelectItem value="refurb">Refurbished</SelectItem>
              </SelectContent>
            </Select>
            {filters.condition && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => updateFilters({ condition: '' })}
                className="h-9 w-8 p-0 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Price Range */}
          <div className="flex gap-2">
            <Input
              placeholder="Min Price"
              type="number"
              value={filters.min_price}
              onChange={(e) => updateFilters({ min_price: e.target.value })}
              className="w-24 bg-white border-gray-300"
            />
            <Input
              placeholder="Max Price"
              type="number"
              value={filters.max_price}
              onChange={(e) => updateFilters({ max_price: e.target.value })}
              className="w-24 bg-white border-gray-300"
            />
          </div>
        </div>

        {/* Reset Link */}
        {activeFiltersCount > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Reset
            </button>
            <span className="px-2 py-1 text-xs font-medium bg-gray-200 text-gray-600 rounded">
              {activeFiltersCount}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}