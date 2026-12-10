import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private, signed-in or form-only pages that should not be indexed.
      disallow: [
        "/admin",
        "/api/",
        "/auth",
        "/my-listings",
        "/new",
        "/listings/*/edit",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
