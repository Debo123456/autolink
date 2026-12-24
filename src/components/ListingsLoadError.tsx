"use client"

import EmptyState from "@/components/EmptyState"

interface ListingsLoadErrorProps {
  title?: string
}

/** Shown when a listings query fails, so an outage doesn't look like an empty marketplace. */
export default function ListingsLoadError({
  title = "We couldn't load listings right now",
}: ListingsLoadErrorProps) {
  return (
    <div role="alert">
      <EmptyState
        icon="error"
        title={title}
        description="Something went wrong on our side. Please try again in a moment."
        action={{
          label: "Try again",
          // Full reload: router.refresh() waits behind any pending server actions and can hang
          onClick: () => window.location.reload(),
        }}
      />
    </div>
  )
}
