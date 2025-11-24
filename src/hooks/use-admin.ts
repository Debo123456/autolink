"use client"

import { useState, useEffect } from 'react'
import { useAuth } from './use-auth'

export function useAdmin() {
  const { user, loading } = useAuth()
  const [isAdmin, setIsAdmin] = useState(false)
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [adminLoading, setAdminLoading] = useState(true)

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdmin(false)
        setIsSuperAdmin(false)
        setUserRole(null)
        setAdminLoading(false)
        return
      }

      try {
        // Fetch user profile to get role
        const response = await fetch('/api/user/role', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        })

        if (response.ok) {
          const data = await response.json()
          const role = data.role || 'user'
          
          setUserRole(role)
          setIsAdmin(role === 'admin' || role === 'super_admin')
          setIsSuperAdmin(role === 'super_admin')
        } else {
          setUserRole('user')
          setIsAdmin(false)
          setIsSuperAdmin(false)
        }
      } catch (error) {
        console.error('Error checking admin status:', error)
        setUserRole('user')
        setIsAdmin(false)
        setIsSuperAdmin(false)
      } finally {
        setAdminLoading(false)
      }
    }

    if (!loading) {
      checkAdminStatus()
    }
  }, [user, loading])

  return {
    isAdmin,
    isSuperAdmin,
    userRole,
    adminLoading: adminLoading || loading,
  }
}
