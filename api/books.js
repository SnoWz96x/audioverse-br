import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

export default async function handler(request, response) {
  try {
    const supabase = getSupabaseAdmin()
    const user = await getAuthenticatedUser(request)

    if (request.method === 'GET') {
      const { data, error } = await supabase
        .from('books')
        .select('id,title,author,description,cover_url,theme,status,source_type,external_id,created_at')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(80)

      if (error) throw error

      const bookIds = data.map((book) => book.id)
      const { data: progressRows, error: progressError } = bookIds.length > 0
        ? await supabase
          .from('reading_progress')
          .select('book_id,mode,position_seconds,progress_percent,updated_at')
          .eq('owner_id', user.id)
          .in('book_id', bookIds)
        : { data: [], error: null }

      if (progressError) throw progressError

      const progressByBook = new Map()
      for (const progress of progressRows || []) {
        const current = progressByBook.get(progress.book_id) || {}
        current[progress.mode] = progress
        progressByBook.set(progress.book_id, current)
      }

      return sendJson(response, 200, {
        books: data.map((book) => ({
          ...book,
          progress: progressByBook.get(book.id) || {},
        })),
      })
    }

    if (request.method === 'POST') {
      const body = request.body || {}
      const { title, author, description, cover_url, theme = 'book-teal' } = body

      if (!title || typeof title !== 'string') {
        return sendJson(response, 400, { error: 'title is required' })
      }

      const { data, error } = await supabase
        .from('books')
        .insert({
          title,
          author,
          description,
          cover_url,
          theme,
          owner_id: user.id,
          status: 'imported',
        })
        .select('id,title,author,description,cover_url,theme,status,created_at')
        .single()

      if (error) throw error
      return sendJson(response, 201, { book: data })
    }

    response.setHeader('Allow', 'GET, POST')
    return sendJson(response, 405, { error: 'method not allowed' })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
