/**
 * schema.org JSON-LD builders for search engines (Product/Offer, BreadcrumbList).
 * Pure functions: no database or request access, so they are easy to test.
 */

import { getSiteUrl, SITE_NAME } from "@/lib/site"

export interface ListingForStructuredData {
  id: string
  title: string
  description: string | null
  listing_type: "have" | "need"
  price: number | null
  currency: string | null
  condition: string | null
  make: string | null
  model: string | null
  year: string | null
  status: string
  images: unknown
}

type JsonLd = Record<string, unknown>

const CONDITION_URLS: Record<string, string> = {
  new: "https://schema.org/NewCondition",
  used: "https://schema.org/UsedCondition",
  refurb: "https://schema.org/RefurbishedCondition",
}

const AVAILABILITY_URLS: Record<string, string> = {
  active: "https://schema.org/InStock",
  sold: "https://schema.org/SoldOut",
  closed: "https://schema.org/Discontinued",
}

/** Makes a URL absolute against the site URL; leaves absolute URLs as they are. */
export function toAbsoluteUrl(url: string, siteUrl = getSiteUrl()): string {
  if (/^https?:\/\//i.test(url)) return url
  return `${siteUrl}/${url.replace(/^\/+/, "")}`
}

function listingImages(images: unknown, siteUrl: string): string[] {
  if (!Array.isArray(images)) return []
  return images
    .filter((src): src is string => typeof src === "string" && src.trim() !== "")
    .map((src) => toAbsoluteUrl(src, siteUrl))
}

/**
 * Product + Offer for a "have" (for sale) listing with a price.
 * Returns null for "need" (wanted) listings and listings without a valid
 * price: Google treats a Product without offers as invalid, and a wanted
 * post is not a product offered for sale.
 */
export function buildListingProductJsonLd(
  listing: ListingForStructuredData,
  siteUrl = getSiteUrl()
): JsonLd | null {
  if (listing.listing_type !== "have") return null
  if (listing.price == null || !Number.isFinite(listing.price) || listing.price <= 0) return null

  const url = `${siteUrl}/listings/${listing.id}`
  const images = listingImages(listing.images, siteUrl)
  const vehicle = [listing.year, listing.make, listing.model].filter(Boolean).join(" ")
  const description = listing.description?.replace(/\s+/g, " ").trim()
  const itemCondition = listing.condition ? CONDITION_URLS[listing.condition] : undefined
  const availability = AVAILABILITY_URLS[listing.status]

  const offer: JsonLd = {
    "@type": "Offer",
    url,
    price: listing.price.toFixed(2),
    priceCurrency: (listing.currency || "JMD").toUpperCase(),
    ...(availability ? { availability } : {}),
    ...(itemCondition ? { itemCondition } : {}),
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    url,
    ...(description ? { description } : {}),
    ...(images.length > 0 ? { image: images } : {}),
    ...(listing.make ? { brand: { "@type": "Brand", name: listing.make } } : {}),
    ...(vehicle ? { isAccessoryOrSparePartFor: { "@type": "Vehicle", name: vehicle } } : {}),
    offers: offer,
  }
}

/** BreadcrumbList for Home > Listings > <listing title>. */
export function buildListingBreadcrumbJsonLd(
  listing: Pick<ListingForStructuredData, "id" | "title">,
  siteUrl = getSiteUrl()
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Listings", item: `${siteUrl}/listings` },
      { "@type": "ListItem", position: 3, name: listing.title, item: `${siteUrl}/listings/${listing.id}` },
    ],
  }
}

/**
 * Serialises JSON-LD for a <script type="application/ld+json"> tag.
 * Escapes "<" so user text such as "</script>" can't break out of the tag.
 */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029")
}
