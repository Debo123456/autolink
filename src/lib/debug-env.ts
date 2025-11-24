/**
 * Debug utility to check environment variables
 * This helps troubleshoot environment variable loading issues
 */

export function debugEnvironmentVariables() {
  if (typeof window === 'undefined') {
    // Server-side
    console.log('=== SERVER-SIDE ENVIRONMENT VARIABLES ===')
    console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET')
    console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET')
    console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT SET')
  } else {
    // Client-side
    console.log('=== CLIENT-SIDE ENVIRONMENT VARIABLES ===')
    console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET')
    console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET')
    
    // Show partial values for debugging (never log full keys in production)
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log('SUPABASE_URL (partial):', process.env.NEXT_PUBLIC_SUPABASE_URL.substring(0, 20) + '...')
    }
    if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log('ANON_KEY (partial):', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 20) + '...')
    }
  }
}
