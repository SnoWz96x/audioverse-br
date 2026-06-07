import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

export default async function handler(request, response) {
  try {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET')
      return sendJson(response, 405, { error: 'method not allowed' })
    }

    const user = await getAuthenticatedUser(request)
    const supabase = getSupabaseAdmin()
    const id = request.query.id

    if (!id) {
      return sendJson(response, 400, { error: 'id is required' })
    }

    const { data: book, error } = await supabase
      .from('books')
      .select('id,title,author,description,cover_url,theme,status,source_type,external_id,created_at,book_files(id,file_type,storage_path,mime_type,size_bytes,extracted_text_path,created_at)')
      .eq('id', id)
      .eq('owner_id', user.id)
      .single()

    if (error || !book) {
      return sendJson(response, 404, { error: 'book not found' })
    }

    const { data: progress } = await supabase
      .from('reading_progress')
      .select('mode,chapter_index,position_seconds,progress_percent,updated_at')
      .eq('book_id', id)
      .eq('owner_id', user.id)

    return sendJson(response, 200, { book, progress: progress || [] })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
