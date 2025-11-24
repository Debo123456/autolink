"use client"

import { useEffect, useState } from 'react'

/**
 * Hook to handle hydration mismatches caused by browser extensions
 * Returns true when the component is mounted on the client
 */
export function useHydration() {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  return isHydrated
}

/**
 * Hook to prevent hydration mismatches by only rendering on client
 * Useful for components that are affected by browser extensions
 */
export function useClientOnly() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return mounted
}
