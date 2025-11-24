import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistanceToNow, parseISO } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Date formatting utilities
export const formatDate = (date: string | Date, formatString = "MMM dd, yyyy") => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, formatString)
}

export const formatRelativeTime = (date: string | Date) => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return formatDistanceToNow(dateObj, { addSuffix: true })
}

// Price formatting
export const formatPrice = (price: number, currency = "USD") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(price)
}

// Text utilities
export const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + "..."
}

export const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Array utilities
export const groupBy = <T>(array: T[], key: keyof T) => {
  return array.reduce((groups, item) => {
    const group = String(item[key])
    groups[group] = groups[group] || []
    groups[group].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

export const sortBy = <T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = a[key]
    const bVal = b[key]
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1
    if (aVal > bVal) return direction === 'asc' ? 1 : -1
    return 0
  })
}

// Validation utilities
export const isValidEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const isValidPhone = (phone: string) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

// URL utilities
export const buildSearchUrl = (params: Record<string, unknown>) => {
  const searchParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => searchParams.append(key, String(item)))
      } else {
        searchParams.set(key, String(value))
      }
    }
  })
  
  return searchParams.toString()
}

// File utilities
export const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const getFileExtension = (filename: string) => {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2)
}

// Local storage utilities
export const getFromStorage = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue
  
  try {
    const item = window.localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

export const setToStorage = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return
  
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Handle storage errors silently
  }
}

// Debounce utility
export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Throttle utility
export const throttle = <T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Supabase Query Builders
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

// Type for Supabase query builder
type SupabaseQuery = {
  or: (query: string) => SupabaseQuery
  eq: (column: string, value: unknown) => SupabaseQuery
  ilike: (column: string, value: string) => SupabaseQuery
  gte: (column: string, value: number) => SupabaseQuery
  lte: (column: string, value: number) => SupabaseQuery
}

export interface ListingFilterParams {
  search?: string
  listing_type?: 'have' | 'need'
  parish?: string
  condition?: 'new' | 'used' | 'refurb'
  min_price?: string
  max_price?: string
}

export interface FavoritesFilterParams extends ListingFilterParams {
  user_id: string
}

/**
 * Applies text search filters to a Supabase query
 * Uses ilike for case-insensitive search on title and description
 */
export function applyTextSearch(
  query: SupabaseQuery,
  search?: string
): SupabaseQuery {
  if (!search?.trim()) return query
  
  return query.or(`title.ilike.%${search.trim()}%,description.ilike.%${search.trim()}%`)
}

/**
 * Applies exact match filters to a Supabase query
 * Used for listing_type, condition, and other enum-like fields
 */
export function applyExactFilters(
  query: SupabaseQuery,
  filters: {
    listing_type?: 'have' | 'need'
    condition?: 'new' | 'used' | 'refurb'
  }
): SupabaseQuery {
  let q = query
  
  if (filters.listing_type) {
    q = q.eq('listing_type', filters.listing_type)
  }
  
  if (filters.condition) {
    q = q.eq('condition', filters.condition)
  }
  
  return q
}

/**
 * Applies partial match filters to a Supabase query
 * Uses ilike for case-insensitive partial matching
 */
export function applyPartialFilters(
  query: SupabaseQuery,
  filters: {
    parish?: string
  }
): SupabaseQuery {
  let q = query
  
  if (filters.parish?.trim()) {
    q = q.ilike('parish', `%${filters.parish.trim()}%`)
  }
  
  return q
}

/**
 * Applies price range filters to a Supabase query
 * Uses gte for minimum price and lte for maximum price
 */
export function applyPriceFilters(
  query: SupabaseQuery,
  filters: {
    min_price?: string
    max_price?: string
  }
): SupabaseQuery {
  let q = query
  
  if (filters.min_price) {
    const minPrice = parseFloat(filters.min_price)
    if (!isNaN(minPrice)) {
      q = q.gte('price', minPrice)
    }
  }
  
  if (filters.max_price) {
    const maxPrice = parseFloat(filters.max_price)
    if (!isNaN(maxPrice)) {
      q = q.lte('price', maxPrice)
    }
  }
  
  return q
}

/**
 * Applies all listing filters to a Supabase query
 * Combines text search, exact filters, partial filters, and price filters
 */
export function applyListingFilters(
  query: SupabaseQuery,
  filters: ListingFilterParams
): SupabaseQuery {
  // Apply text search
  let q = applyTextSearch(query, filters.search)
  
  // Apply exact match filters
  q = applyExactFilters(q, {
    listing_type: filters.listing_type,
    condition: filters.condition
  })
  
  // Apply partial match filters
  q = applyPartialFilters(q, {
    parish: filters.parish
  })
  
  // Apply price range filters
  q = applyPriceFilters(q, {
    min_price: filters.min_price,
    max_price: filters.max_price
  })
  
  return q
}

/**
 * Builds a filtered listings query with all standard filters
 * Returns a typed Supabase query ready for execution
 */
export async function buildListingsQuery(
  supabase: SupabaseClient<Database>,
  filters: ListingFilterParams = {}
) {
  // First, let's try a simple query to test the connection
  console.log('Testing basic listings query...')
  const testQuery = supabase.from('listings').select('id, title').limit(1)
  const testResult = await testQuery
  console.log('Test query result:', testResult)
  
  let query = supabase
    .from('listings')
    .select(`
      id,
      title,
      description,
      listing_type,
      price,
      currency,
      parish,
      make,
      model,
      year,
      condition,
      images,
      status,
      created_at,
      updated_at,
      user_id
    `)
    .order('created_at', { ascending: false })
    .limit(30)

  // Apply filters directly
  if (filters.search?.trim()) {
    query = query.or(`title.ilike.%${filters.search.trim()}%,description.ilike.%${filters.search.trim()}%`)
  }

  if (filters.listing_type) {
    query = query.eq('listing_type', filters.listing_type)
  }

  if (filters.parish?.trim()) {
    query = query.ilike('parish', `%${filters.parish.trim()}%`)
  }

  if (filters.condition) {
    query = query.eq('condition', filters.condition)
  }

  if (filters.min_price) {
    const minPrice = parseFloat(filters.min_price)
    if (!isNaN(minPrice)) {
      query = query.gte('price', minPrice)
    }
  }

  if (filters.max_price) {
    const maxPrice = parseFloat(filters.max_price)
    if (!isNaN(maxPrice)) {
      query = query.lte('price', maxPrice)
    }
  }

  // Add error logging for debugging
  try {
    const result = await query
    if (result.error) {
      console.error('buildListingsQuery error:', result.error)
      console.error('Error details:', JSON.stringify(result.error, null, 2))
      console.error('Query filters:', filters)
      console.error('Query SQL:', query.toString())
    }
    return result
  } catch (err) {
    console.error('buildListingsQuery exception:', err)
    console.error('Query filters:', filters)
    throw err
  }
}

/**
 * Builds a filtered favorites query with all standard filters
 * Returns a typed Supabase query ready for execution
 */
export async function buildFavoritesQuery(
  supabase: SupabaseClient<Database>,
  filters: FavoritesFilterParams
) {
  // First, get the user's favorite listing IDs
  const { data: favorites, error: favoritesError } = await supabase
    .from('favorites')
    .select('listing_id, created_at')
    .eq('user_id', filters.user_id)
    .order('created_at', { ascending: false })

  if (favoritesError) {
    console.error('Error fetching favorites:', favoritesError)
    return { data: [], error: favoritesError }
  }

  if (!favorites || favorites.length === 0) {
    return { data: [], error: null }
  }

  // Extract listing IDs
  const listingIds = favorites.map(fav => fav.listing_id)

  // Now query the listings with filters
  let query = supabase
    .from('listings')
    .select(`
      id, title, description, listing_type, price, currency, parish, 
      make, model, year, condition, images, status, created_at, updated_at, user_id,
      profiles!listings_user_id_fkey(id, display_name, avatar_url, parish)
    `)
    .in('id', listingIds)
    .eq('status', 'active')

  // Apply filters
  if (filters.search?.trim()) {
    query = query.or(`title.ilike.%${filters.search.trim()}%,description.ilike.%${filters.search.trim()}%`)
  }

  if (filters.listing_type) {
    query = query.eq('listing_type', filters.listing_type)
  }

  if (filters.parish?.trim()) {
    query = query.ilike('parish', `%${filters.parish.trim()}%`)
  }

  if (filters.condition) {
    query = query.eq('condition', filters.condition)
  }

  if (filters.min_price) {
    const minPrice = parseFloat(filters.min_price)
    if (!isNaN(minPrice)) {
      query = query.gte('price', minPrice)
    }
  }

  if (filters.max_price) {
    const maxPrice = parseFloat(filters.max_price)
    if (!isNaN(maxPrice)) {
      query = query.lte('price', maxPrice)
    }
  }

  const result = await query
    .order('created_at', { ascending: false })
    .limit(30)
  
  if (result.error) {
    console.error('buildFavoritesQuery error:', result.error)
    console.error('Query filters:', filters)
  }
  
  return result
}

/**
 * Validates and sanitizes filter parameters
 * Returns cleaned filters with proper types
 */
export function sanitizeFilters(rawFilters: Record<string, unknown>): ListingFilterParams {
  return {
    search: typeof rawFilters.search === 'string' ? rawFilters.search.trim() : undefined,
    listing_type: rawFilters.listing_type === 'have' || rawFilters.listing_type === 'need' 
      ? rawFilters.listing_type 
      : undefined,
    parish: typeof rawFilters.parish === 'string' ? rawFilters.parish.trim() : undefined,
    condition: rawFilters.condition === 'new' || rawFilters.condition === 'used' || rawFilters.condition === 'refurb'
      ? rawFilters.condition
      : undefined,
    min_price: typeof rawFilters.min_price === 'string' ? rawFilters.min_price : undefined,
    max_price: typeof rawFilters.max_price === 'string' ? rawFilters.max_price : undefined,
  }
}
