import { getAuthenticatedUser, getSupabaseAdmin, sendJson } from './_supabase.js'

export default async function handler(request, response) {
  try {
    const user = await getAuthenticatedUser(request)
    const supabase = getSupabaseAdmin()

    if (request.method === 'GET') {
      const { data, error } = await supabase
        .from('voice_profiles')
        .select('id,name,engine,language,reference_audio_path,reference_text,settings,created_at')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return sendJson(response, 200, { voices: data })
    }

    if (request.method === 'POST') {
      const { name, engine = 'piper', language = 'pt-BR', reference_audio_path, reference_text, settings = {} } = request.body || {}

      if (!name) {
        return sendJson(response, 400, { error: 'name is required' })
      }

      const { data, error } = await supabase
        .from('voice_profiles')
        .insert({
          owner_id: user.id,
          name,
          engine,
          language,
          reference_audio_path,
          reference_text,
          settings,
        })
        .select('id,name,engine,language,reference_audio_path,reference_text,settings,created_at')
        .single()

      if (error) throw error
      return sendJson(response, 201, { voice: data })
    }

    response.setHeader('Allow', 'GET, POST')
    return sendJson(response, 405, { error: 'method not allowed' })
  } catch (error) {
    return sendJson(response, error.statusCode || 500, { error: error.message })
  }
}
