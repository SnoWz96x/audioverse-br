import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

const allowedMimeTypes = new Set([
  'application/pdf',
  'application/epub+zip',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

function getFileType(fileName = '', mimeType = '') {
  const suffix = fileName.toLowerCase().split('.').pop()

  if (suffix === 'pdf' || mimeType === 'application/pdf') return 'pdf'
  if (suffix === 'epub' || mimeType === 'application/epub+zip') return 'epub'
  if (suffix === 'txt' || mimeType === 'text/plain') return 'txt'
  if (suffix === 'docx' || mimeType.includes('wordprocessingml')) return 'docx'

  return null
}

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
    const {
      title,
      author,
      description,
      storage_path,
      file_name,
      mime_type,
      size_bytes,
      theme = 'book-teal',
    } = request.body || {}

    if (!title || !storage_path || !file_name) {
      return sendJson(response, 400, { error: 'title, storage_path and file_name are required' })
    }

    const fileType = getFileType(file_name, mime_type || '')
    if (!fileType) {
      return sendJson(response, 400, { error: 'unsupported file extension' })
    }

    if (mime_type && !allowedMimeTypes.has(mime_type)) {
      return sendJson(response, 400, { error: `unsupported mime type: ${mime_type}` })
    }

    const { data: book, error: bookError } = await supabase
      .from('books')
      .insert({
        owner_id: user.id,
        title,
        author,
        description,
        theme,
        status: 'extracting',
        source_type: 'upload',
        source_url: storage_path,
      })
      .select('id,title,author,description,cover_url,theme,status,created_at')
      .single()

    if (bookError) throw bookError

    const { data: bookFile, error: fileError } = await supabase
      .from('book_files')
      .insert({
        book_id: book.id,
        owner_id: user.id,
        file_type: fileType,
        storage_path,
        mime_type,
        size_bytes,
      })
      .select('id,book_id,file_type,storage_path,mime_type,size_bytes,created_at')
      .single()

    if (fileError) throw fileError

    const extraction = await dispatchExtraction(bookFile)
    return sendJson(response, 201, { book, book_file: bookFile, extraction })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
