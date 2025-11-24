/**
 * Environment variable validation and utilities
 */

export function validateSupabaseEnv() {
    console.log(process.env);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const missing = []
  
  if (!supabaseUrl) {
    missing.push('NEXT_PUBLIC_SUPABASE_URL')
  }
  
  if (!supabaseAnonKey) {
    missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing.join(', '))
    console.error('Please check your .env.local file and ensure all variables are set.')
    return false
  }

  return true
}

export function validateSupabaseServerEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  const missing = []
  
  if (!supabaseUrl) {
    missing.push('NEXT_PUBLIC_SUPABASE_URL')
  }
  
  if (!supabaseAnonKey) {
    missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  if (!serviceRoleKey || serviceRoleKey === 'your_service_role_key_here') {
    missing.push('SUPABASE_SERVICE_ROLE_KEY')
  }

  if (missing.length > 0) {
    console.error('Missing required server environment variables:', missing.join(', '))
    console.error('Please check your .env.local file and ensure all variables are set.')
    return false
  }

  return true
}

export function getSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    isValid: !!(supabaseUrl && supabaseAnonKey)
  }
}
