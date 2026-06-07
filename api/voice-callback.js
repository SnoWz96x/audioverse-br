import { getBearerToken, getSupabaseAdmin, sendJson } from './_supabase.js'

export default async function handler(request, response) {
  try {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      return sendJson(response, 405, { error: 'method not allowed' })
    }

    const token = getBearerToken(request)
    if (!process.env.TTS_WORKER_TOKEN || token !== process.env.TTS_WORKER_TOKEN) {
      return sendJson(response, 401, { error: 'invalid worker token' })
    }

    const { job_id, status, progress, audio_url, error_message } = request.body || {}
    if (!job_id || !status) {
      return sendJson(response, 400, { error: 'job_id and status are required' })
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('voice_jobs')
      .update({
        status,
        progress: Number.isFinite(progress) ? progress : undefined,
        audio_url,
        error_message,
        updated_at: new Date().toISOString(),
      })
      .eq('id', job_id)
      .select('id,book_id,status,progress,audio_url,error_message,updated_at')
      .single()

    if (error) throw error
    if (data?.book_id && status === 'completed') {
      await supabase
        .from('books')
        .update({ status: 'audio_ready', updated_at: new Date().toISOString() })
        .eq('id', data.book_id)
    }

    if (data?.book_id && status === 'failed') {
      await supabase
        .from('books')
        .update({ status: 'audio_failed', updated_at: new Date().toISOString() })
        .eq('id', data.book_id)
    }

    return sendJson(response, 200, { job: data })
  } catch (error) {
    return sendJson(response, 500, { error: error.message })
  }
}
