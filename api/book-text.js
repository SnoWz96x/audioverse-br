import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

async function blobToText(payload) {
  if (!payload) return ''
  if (typeof payload.text === 'function') return payload.text()
  if (payload instanceof ArrayBuffer) return new TextDecoder().decode(payload)
  if (ArrayBuffer.isView(payload)) return new TextDecoder().decode(payload)
  return String(payload)
}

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

    const { data: bookFile, error } = await supabase
      .from('book_files')
      .select('id,book_id,extracted_text_path,books(id,title,owner_id,status)')
      .eq('book_id', id)
      .eq('owner_id', user.id)
      .not('extracted_text_path', 'is', null)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()

    if (error) throw error

    if (!bookFile?.extracted_text_path) {
      return sendJson(response, 404, { error: 'extracted text not found' })
    }

    const { data, error: downloadError } = await supabase.storage
      .from('book-text')
      .download(bookFile.extracted_text_path)

    if (downloadError) throw downloadError

    return sendJson(response, 200, {
      book_id: id,
      book_file_id: bookFile.id,
      text: await blobToText(data),
    })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
