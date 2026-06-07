import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

async function dispatchVoiceJob(job) {
  if (!process.env.TTS_WORKER_URL) return { dispatched: false, reason: 'TTS_WORKER_URL not configured' }

  const response = await fetch(`${process.env.TTS_WORKER_URL}/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.TTS_WORKER_TOKEN || ''}`,
    },
    body: JSON.stringify({ job_id: job.id }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`TTS worker dispatch failed: ${text}`)
  }

  return { dispatched: true }
}

export default async function handler(request, response) {
  try {
    const supabase = getSupabaseAdmin()
    const user = await getAuthenticatedUser(request)

    if (request.method === 'GET') {
      const bookId = request.query.book_id
      let query = supabase
        .from('voice_jobs')
        .select('id,book_id,engine,voice_id,status,progress,error_message,audio_url,created_at,updated_at')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (bookId) query = query.eq('book_id', bookId)

      const { data, error } = await query
      if (error) throw error
      return sendJson(response, 200, { jobs: data })
    }

    if (request.method === 'POST') {
      const body = request.body || {}
      const { book_id, engine = 'piper', voice_id, language = 'pt-BR' } = body

      if (!book_id || !voice_id) {
        return sendJson(response, 400, { error: 'book_id and voice_id are required' })
      }

      const { data: book, error: bookError } = await supabase
        .from('books')
        .select('id')
        .eq('id', book_id)
        .eq('owner_id', user.id)
        .single()

      if (bookError || !book) {
        return sendJson(response, 404, { error: 'book not found' })
      }

      const { data: job, error } = await supabase
        .from('voice_jobs')
        .insert({
          book_id,
          owner_id: user.id,
          engine,
          voice_id,
          language,
          status: 'queued',
          progress: 0,
        })
        .select('id,book_id,engine,voice_id,language,status,progress,created_at')
        .single()

      if (error) throw error

      const dispatch = await dispatchVoiceJob(job)
      return sendJson(response, 201, { job, dispatch })
    }

    response.setHeader('Allow', 'GET, POST')
    return sendJson(response, 405, { error: 'method not allowed' })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
