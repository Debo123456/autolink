/**
 * Site-wide constants for metadata, canonical URLs, robots and sitemap.
 */

export const SITE_NAME = "Autoparts"

export const SITE_DESCRIPTION =
  "Find and sell automotive parts with ease. Connect buyers and sellers in the automotive community."

/**
 * Absolute base URL of the site, without a trailing slash.
 * Uses NEXT_PUBLIC_SITE_URL and falls back to localhost for local development.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  return raw.replace(/\/+$/, "")
}

/**
 * Shortens text to a meta-description-friendly length on a word boundary.
 */
export function toMetaDescription(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= maxLength) return clean
  const cut = clean.slice(0, maxLength - 1)
  const lastSpace = cut.lastIndexOf(" ")
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}
