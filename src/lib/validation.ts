import { z } from 'zod'
import { listingFormSchema, commentFormSchema, profileUpdateSchema } from '@/types/listings'

/**
 * Validation utilities for forms
 */

// Re-export schemas for convenience
export { listingFormSchema, commentFormSchema, profileUpdateSchema }

/**
 * Validates listing form data
 */
export const validateListingForm = (data: unknown) => {
  return listingFormSchema.safeParse(data)
}

/**
 * Validates comment form data
 */
export const validateCommentForm = (data: unknown) => {
  return commentFormSchema.safeParse(data)
}

/**
 * Validates profile update data
 */
export const validateProfileUpdate = (data: unknown) => {
  return profileUpdateSchema.safeParse(data)
}

/**
 * Extracts validation errors from Zod result
 */
export const extractValidationErrors = <T>(result: z.ZodSafeParseResult<T>) => {
  if (result.success) {
    return null
  }

  const errors: Record<string, string> = {}
  result.error.issues.forEach((error) => {
    const path = error.path.join('.')
    errors[path] = error.message
  })

  return errors
}

/**
 * Formats validation errors for display
 */
export const formatValidationErrors = (errors: Record<string, string>) => {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    message,
  }))
}

/**
 * Common validation patterns
 */
export const validationPatterns = {
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[\+]?[1-9][\d]{0,15}$/, 'Invalid phone number'),
  url: z.string().url('Invalid URL'),
  price: z.number().min(0, 'Price must be positive'),
  year: z.string().regex(/^(19|20)\d{2}$/, 'Invalid year'),
  parish: z.string().min(2, 'Parish must be at least 2 characters'),
} as const

/**
 * Custom validation functions
 */
export const validators = {
  /**
   * Validates that at least one image is provided for listings
   */
  hasImages: (images: string[]) => {
    return images.length > 0 || 'At least one image is required'
  },

  /**
   * Validates that price is provided when listing type is 'have'
   */
  priceRequiredForHave: (listingType: 'have' | 'need', price?: number) => {
    if (listingType === 'have' && (!price || price <= 0)) {
      return 'Price is required for "I Have" listings'
    }
    return true
  },

  /**
   * Validates that description is provided for 'need' listings
   */
  descriptionRequiredForNeed: (listingType: 'have' | 'need', description?: string) => {
    if (listingType === 'need' && (!description || description.trim().length === 0)) {
      return 'Description is required for "I Need" listings'
    }
    return true
  },
} as const
