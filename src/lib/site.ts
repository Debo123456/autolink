/**
 * Site-wide constants for metadata, canonical URLs, robots and sitemap.
 */

import type { Metadata } from "next"

export const SITE_NAME = "Autoparts"

export const SITE_DESCRIPTION =
  "Find and sell automotive parts with ease. Connect buyers and sellers in the automotive community."

/** Title of the home page, and of shared links that have no title of their own. */
export const SITE_TITLE = `${SITE_NAME} - Auto Parts Marketplace`

/** Share image for pages without their own photo (src/app/opengraph-image.tsx). */
export const DEFAULT_SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: SITE_TITLE,
}

/**
 * Absolute base URL of the site, without a trailing slash.
 * Uses NEXT_PUBLIC_SITE_URL and falls back to localhost for local development.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  return raw.replace(/\/+$/, "")
}

interface ShareMetadataInput {
  title: string
  description: string
  /** Site-relative path for og:url. Leave out when pages inherit the result. */
  path?: string
  /** The page's own photos; the default share image is used when empty. */
  images?: { url: string; alt: string }[]
}

/**
 * Open Graph and Twitter tags for link previews (WhatsApp, Facebook, X).
 * Next.js replaces a parent's `openGraph`/`twitter` instead of merging them,
 * so each page has to pass the full set, image and site name included.
 */
export function buildShareMetadata({
  title,
  description,
  path,
  images = [],
}: ShareMetadataInput): Pick<Metadata, "openGraph" | "twitter"> {
  const shareImages = images.length > 0 ? images : [DEFAULT_SHARE_IMAGE]

  return {
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      ...(path ? { url: path } : {}),
      images: shareImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: shareImages.map(({ url, alt }) => ({ url, alt })),
    },
  }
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
