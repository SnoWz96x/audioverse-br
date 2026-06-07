import { createClient } from '@supabase/supabase-js'

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error('Supabase admin env vars are missing')
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

export function sendJson(response, statusCode, payload) {
  response.status(statusCode).setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify(payload))
}

export function getBearerToken(request) {
  const header = request.headers.authorization || ''
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
}

export async function getAuthenticatedUser(request) {
  const token = getBearerToken(request)

  if (!token) {
    const error = new Error('missing bearer token')
    error.statusCode = 401
    throw error
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    const authError = new Error('invalid bearer token')
    authError.statusCode = 401
    throw authError
  }

  return data.user
}
