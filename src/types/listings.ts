import { z } from 'zod'

// TypeScript types mirroring the database schema
export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
  parish: string | null
  created_at: string
}

export interface Listing {
  id: string
  user_id: string
  listing_type: 'have' | 'need'
  title: string
  description: string | null
  make: string | null
  model: string | null
  year: string | null
  condition: 'new' | 'used' | 'refurb' | null
  price: number | null
  currency: string
  parish: string | null
  images: string[]
  status: string
  created_at: string
  updated_at: string
}

export interface Comment {
  id: string
  listing_id: string
  user_id: string
  message: string
  price_offer: number | null
  created_at: string
}

export interface Favorite {
  user_id: string
  listing_id: string
  created_at: string
}

export interface Report {
  id: string
  listing_id: string | null
  reporter_id: string | null
  reason: string | null
  created_at: string
}

// Extended types with relationships
export interface ListingWithProfile extends Listing {
  profiles: Profile
}

export interface CommentWithProfile extends Comment {
  profiles: Profile
}

// Zod validation schemas

// react-hook-form's `valueAsNumber` turns an empty number input into NaN.
// Treat NaN as "not given" so optional number fields can be left blank.
const nanToUndefined = (value: number | undefined) =>
  Number.isNaN(value) ? undefined : value

export const listingFormSchema = z.object({
  listing_type: z.enum(['have', 'need'], {
    message: 'Please select a listing type',
  }),
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be no more than 100 characters'),
  description: z.string()
    .max(2000, 'Description must be no more than 2000 characters')
    .optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.string().optional(),
  condition: z.enum(['new', 'used', 'refurb']).optional(),
  price: z
    .preprocess(nanToUndefined, z.number().min(0, 'Price must be positive').optional())
    .optional(),
  currency: z.string().default('JMD').optional(),
  parish: z.string().optional(),
  images: z.array(z.string()).default([]).optional(),
})

export const commentFormSchema = z.object({
  message: z.string()
    .min(1, 'Message is required')
    .max(1000, 'Message must be no more than 1000 characters'),
  price_offer: z
    .preprocess(nanToUndefined, z.number().min(0, 'Price offer must be positive').optional())
    .optional(),
})

export const profileUpdateSchema = z.object({
  display_name: z.string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name must be no more than 50 characters')
    .optional(),
  avatar_url: z.string().url('Invalid avatar URL').optional(),
  parish: z.string()
    .max(100, 'Parish must be no more than 100 characters')
    .optional(),
})

// Type inference from Zod schemas
export type ListingFormData = z.infer<typeof listingFormSchema>
export type CommentFormData = z.infer<typeof commentFormSchema>
export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>

// Utility types for API responses
export interface ApiResponse<T> {
  data: T | null
  error: string | null
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  limit: number
  totalPages: number
}

// Search and filter types
export interface SearchParams {
  q?: string
  listing_type?: 'have' | 'need'
  parish?: string
  condition?: 'new' | 'used' | 'refurb'
  min_price?: number
  max_price?: number
  sort_by?: string
  page?: number
  limit?: number
}

export interface SortOption {
  value: string
  label: string
  field: string
  direction: 'asc' | 'desc'
}

// Form validation error types
export interface ListingFormErrors {
  listing_type?: string
  title?: string
  description?: string
  make?: string
  model?: string
  year?: string
  condition?: string
  price?: string
  currency?: string
  parish?: string
  images?: string
}

// Analytics and stats types
export interface ListingStats {
  total_listings: number
  active_listings: number
  sold_listings: number
  total_views: number
  total_favorites: number
}

export interface ListingAnalytics {
  listing_id: string
  views: number
  favorites: number
  comments: number
  created_at: string
  updated_at: string
}

// Notification types
export interface Notification {
  id: string
  user_id: string
  type: 'comment' | 'favorite' | 'listing_update' | 'system'
  title: string
  message: string
  data?: Record<string, unknown>
  read: boolean
  created_at: string
}