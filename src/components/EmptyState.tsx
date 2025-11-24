"use client"

import { Search, Filter, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  icon: "search" | "filter" | "message"
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

const iconMap = {
  search: Search,
  filter: Filter,
  message: MessageCircle,
}

export default function EmptyState({ 
  icon, 
  title, 
  description, 
  action,
  className = ""
}: EmptyStateProps) {
  const Icon = iconMap[icon]
  
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6 max-w-md">{description}</p>
      {action && (
        <Button onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
