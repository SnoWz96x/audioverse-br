export function getAudiobookshelfConfig() {
  const baseUrl = process.env.AUDIOBOOKSHELF_URL
  const apiKey = process.env.AUDIOBOOKSHELF_API_KEY

  if (!baseUrl || !apiKey) {
    throw new Error('Audiobookshelf env vars are missing')
  }

  return {
    baseUrl: baseUrl.replace(/\/$/, ''),
    apiKey,
  }
}

export async function audiobookshelfFetch(path, init = {}) {
  const { baseUrl, apiKey } = getAudiobookshelfConfig()
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })

  if (!response.ok) {
    throw new Error(`Audiobookshelf request failed: ${response.status} ${await response.text()}`)
  }

  return response.json()
}
