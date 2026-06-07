export async function apiFetch(path, session, options = {}) {
  if (!session?.access_token) {
    throw new Error('Sessao ausente. Entre novamente.')
  }

  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      ...(options.headers || {}),
    },
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.error || `Erro HTTP ${response.status}`)
  }

  return payload
}
