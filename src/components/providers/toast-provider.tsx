"use client"

import { ToastProvider as ToastProviderPrimitive } from "@/components/ui/toast"
import { Toaster } from "@/components/ui/sonner"

export const ToastProvider = () => {
  return (
    <>
      <ToastProviderPrimitive>
        <Toaster />
      </ToastProviderPrimitive>
    </>
  )
}
