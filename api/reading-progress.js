import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

export default async function handler(request, response) {
  try {
    const user = await getAuthenticatedUser(request)
    const supabase = getSupabaseAdmin()

    if (request.method === 'GET') {
      const { book_id, mode = 'text' } = request.query

      if (!book_id) {
        return sendJson(response, 400, { error: 'book_id is required' })
      }

      const { data, error } = await supabase
        .from('reading_progress')
        .select('book_id,mode,chapter_index,position_seconds,progress_percent,updated_at')
        .eq('book_id', book_id)
        .eq('owner_id', user.id)
        .eq('mode', mode)
        .maybeSingle()

      if (error) throw error
      return sendJson(response, 200, { progress: data })
    }

    if (request.method === 'POST') {
      const {
        book_id,
        mode = 'text',
        chapter_index = 0,
        position_seconds = 0,
        progress_percent = 0,
      } = request.body || {}

      if (!book_id) {
        return sendJson(response, 400, { error: 'book_id is required' })
      }

      const { data: book } = await supabase
        .from('books')
        .select('id')
        .eq('id', book_id)
        .eq('owner_id', user.id)
        .single()

      if (!book) {
        return sendJson(response, 404, { error: 'book not found' })
      }

      const payload = {
        book_id,
        owner_id: user.id,
        mode,
        chapter_index,
        position_seconds,
        progress_percent: Math.max(0, Math.min(100, Number(progress_percent) || 0)),
        updated_at: new Date().toISOString(),
      }

      const { data, error } = await supabase
        .from('reading_progress')
        .upsert(payload, { onConflict: 'book_id,owner_id,mode' })
        .select('book_id,mode,chapter_index,position_seconds,progress_percent,updated_at')
        .single()

      if (error) throw error
      return sendJson(response, 200, { progress: data })
    }

    response.setHeader('Allow', 'GET, POST')
    return sendJson(response, 405, { error: 'method not allowed' })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
