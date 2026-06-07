import { audiobookshelfFetch } from './_audiobookshelf.js'
import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

function normalizeItem(item, index, userId) {
  const media = item.media || {}
  const metadata = media.metadata || {}

  return {
    title: metadata.title || item.title || item.name,
    author: metadata.authorName || metadata.author || null,
    description: metadata.description || null,
    cover_url: item.media?.coverPath || null,
    owner_id: userId,
    language: metadata.language || 'pt-BR',
    theme: ['book-teal', 'book-ruby', 'book-gold', 'book-indigo', 'book-olive', 'book-coral'][index % 6],
    status: 'synced_from_audiobookshelf',
    source_type: 'audiobookshelf',
    external_id: item.id,
    metadata: {
      audiobookshelf_item_id: item.id,
      library_id: item.libraryId,
      duration: media.duration,
      num_tracks: media.numTracks,
    },
  }
}

export default async function handler(request, response) {
  try {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      return sendJson(response, 405, { error: 'method not allowed' })
    }

    const { library_id } = request.body || {}
    if (!library_id) {
      return sendJson(response, 400, { error: 'library_id is required' })
    }

    const supabase = getSupabaseAdmin()
    const user = await getAuthenticatedUser(request)
    const data = await audiobookshelfFetch(`/api/libraries/${library_id}/items?limit=100`)
    const items = Array.isArray(data.results) ? data.results : Array.isArray(data.libraryItems) ? data.libraryItems : []

    const books = items
      .map((item, index) => normalizeItem(item, index, user.id))
      .filter((book) => book.title)

    if (books.length === 0) {
      return sendJson(response, 200, { synced: 0 })
    }

    let synced = 0

    for (const book of books) {
      const { data: existing } = await supabase
        .from('books')
        .select('id')
        .eq('owner_id', user.id)
        .eq('source_type', 'audiobookshelf')
        .eq('external_id', book.external_id)
        .maybeSingle()

      const result = existing
        ? await supabase.from('books').update(book).eq('id', existing.id)
        : await supabase.from('books').insert(book)

      if (result.error) throw result.error
      synced += 1
    }

    return sendJson(response, 200, { synced })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
