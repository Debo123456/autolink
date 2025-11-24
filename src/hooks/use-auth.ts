"use client"

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { ensureUserProfile } from '@/lib/actions/auth'
import { debugEnvironmentVariables } from '@/lib/debug-env'
import type { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileCreated, setProfileCreated] = useState(false)

  const ensureProfileExists = useCallback(async () => {
    if (profileCreated || !user) return

    try {
      const result = await ensureUserProfile()
      if (result.success) {
        setProfileCreated(true)
      } else {
        console.error('Failed to ensure profile:', result.error)
      }
    } catch (error) {
      console.error('Error ensuring profile:', error)
    }
  }, [profileCreated, user])

  useEffect(() => {
    // Debug environment variables
    debugEnvironmentVariables()
    
    const supabase = createClient()

    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)

      // If user exists, ensure profile is created
      if (session?.user) {
        await ensureProfileExists()
      }
    }

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)

        // Reset profile created state when user signs out
        if (event === 'SIGNED_OUT') {
          setProfileCreated(false)
        }

        // If user signed in, ensure profile is created
        if (event === 'SIGNED_IN' && session?.user) {
          await ensureProfileExists()
        }
      }
    )

    getInitialSession()

    return () => subscription.unsubscribe()
  }, [ensureProfileExists])

  return {
    user,
    loading,
    profileCreated,
  }
}
