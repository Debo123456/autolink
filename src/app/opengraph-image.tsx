import { ImageResponse } from "next/og"
import { DEFAULT_SHARE_IMAGE, SITE_NAME } from "@/lib/site"

// Default link-preview image, generated once at build time. Pages reference it
// through DEFAULT_SHARE_IMAGE in src/lib/site.ts.
export const alt = DEFAULT_SHARE_IMAGE.alt
export const size = { width: DEFAULT_SHARE_IMAGE.width, height: DEFAULT_SHARE_IMAGE.height }
export const contentType = DEFAULT_SHARE_IMAGE.type

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          backgroundColor: "#0f172a",
          color: "#f8fafc",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 112,
              height: 112,
              marginRight: 32,
              borderRadius: 24,
              backgroundColor: "#f8fafc",
              color: "#0f172a",
              fontSize: 72,
            }}
          >
            {SITE_NAME.charAt(0)}
          </div>
          <div style={{ display: "flex", fontSize: 104 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 48 }}>Auto Parts Marketplace</div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 36, color: "#cbd5e1" }}>
          Find the part you need, or list the parts you have.
        </div>
      </div>
    ),
    size
  )
}
