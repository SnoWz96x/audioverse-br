import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

export default async function handler(request, response) {
  try {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET')
      return sendJson(response, 405, { error: 'method not allowed' })
    }

    const user = await getAuthenticatedUser(request)
    const supabase = getSupabaseAdmin()
    const { book_id } = request.query

    if (!book_id) {
      return sendJson(response, 400, { error: 'book_id is required' })
    }

    const { data: job, error } = await supabase
      .from('voice_jobs')
      .select('id,book_id,status,progress,audio_url,error_message,updated_at')
      .eq('book_id', book_id)
      .eq('owner_id', user.id)
      .eq('status', 'completed')
      .not('audio_url', 'is', null)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error

    if (!job?.audio_url) {
      return sendJson(response, 404, { error: 'audio not found' })
    }

    const storagePath = job.audio_url.includes('/book-audio/')
      ? job.audio_url.split('/book-audio/')[1]
      : job.audio_url

    const { data, error: signedUrlError } = await supabase.storage
      .from('book-audio')
      .createSignedUrl(storagePath, 60 * 30)

    if (signedUrlError) throw signedUrlError

    return sendJson(response, 200, { job, signed_url: data.signedUrl })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
