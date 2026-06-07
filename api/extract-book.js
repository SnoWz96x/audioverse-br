import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

async function dispatchExtraction(bookFile) {
  if (!process.env.TTS_WORKER_URL) {
    return { dispatched: false, reason: 'TTS_WORKER_URL not configured' }
  }

  const response = await fetch(`${process.env.TTS_WORKER_URL.replace(/\/$/, '')}/extract`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.TTS_WORKER_TOKEN || ''}`,
    },
    body: JSON.stringify({ book_file_id: bookFile.id }),
  })

  if (!response.ok) {
    return { dispatched: false, reason: await response.text() }
  }

  return { dispatched: true }
}

export default async function handler(request, response) {
  try {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      return sendJson(response, 405, { error: 'method not allowed' })
    }

    const user = await getAuthenticatedUser(request)
    const supabase = getSupabaseAdmin()
    const { book_id } = request.body || {}

    if (!book_id) {
      return sendJson(response, 400, { error: 'book_id is required' })
    }

    const { data: bookFile, error } = await supabase
      .from('book_files')
      .select('id,book_id,owner_id,storage_path,file_type')
      .eq('book_id', book_id)
      .eq('owner_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()

    if (error) throw error

    if (!bookFile) {
      return sendJson(response, 404, { error: 'book file not found' })
    }

    await supabase
      .from('books')
      .update({ status: 'extracting', updated_at: new Date().toISOString() })
      .eq('id', book_id)
      .eq('owner_id', user.id)

    const extraction = await dispatchExtraction(bookFile)
    return sendJson(response, 200, { book_file: bookFile, extraction })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
