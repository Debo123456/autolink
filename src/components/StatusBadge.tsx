"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock } from "lucide-react"

interface StatusBadgeProps {
  status: string
  className?: string
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "sold":
        return {
          label: "Sold",
          icon: CheckCircle,
          className: "bg-green-100 text-green-800 border-green-200",
        }
      case "closed":
        return {
          label: "Closed",
          icon: XCircle,
          className: "bg-gray-100 text-gray-800 border-gray-200",
        }
      case "active":
        return {
          label: "Active",
          icon: Clock,
          className: "bg-blue-100 text-blue-800 border-blue-200",
        }
      default:
        return {
          label: "Unknown",
          icon: Clock,
          className: "bg-gray-100 text-gray-800 border-gray-200",
        }
    }
  }

  const config = getStatusConfig(status)
  const Icon = config.icon

  return (
    <Badge className={`${config.className} ${className}`}>
      <Icon className="mr-1 h-3 w-3" />
      {config.label}
    </Badge>
  )
}