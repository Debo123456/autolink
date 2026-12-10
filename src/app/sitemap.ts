import type { MetadataRoute } from "next"
import { createClient } from "@/lib/supabase-server"
import { getSiteUrl } from "@/lib/site"

// Rendered per request: the Supabase server client reads cookies, and the
// listing set changes often. Also avoids a database call during `next build`.
export const dynamic = "force-dynamic"

const MAX_LISTINGS = 5000

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/listings`, changeFrequency: "hourly", priority: 0.9 },
  ]

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("listings")
      .select("id, updated_at")
      .eq("status", "active")
      .order("updated_at", { ascending: false })
      .limit(MAX_LISTINGS)

    if (error || !data) {
      if (error) console.error("sitemap: could not load listings", error.message)
      return staticEntries
    }

    const listingEntries: MetadataRoute.Sitemap = data.map((listing) => ({
      url: `${siteUrl}/listings/${listing.id}`,
      lastModified: listing.updated_at,
      changeFrequency: "weekly",
      priority: 0.7,
    }))

    return [...staticEntries, ...listingEntries]
  } catch (err) {
    // Missing env or database unreachable: still serve the static pages.
    console.error("sitemap: could not load listings", err instanceof Error ? err.message : err)
    return staticEntries
  }
}
