const API_URL = import.meta.env.VITE_API_URL ?? ''

export class AnalysisError extends Error {
  constructor(code, message, retryAfter = null) {
    super(message)
    this.code = code
    this.retryAfter = retryAfter
  }
}

/** Sends the requirements to the backend. The Gemini key never reaches the browser. */
export async function requestAnalysis(requirements, { signal } = {}) {
  let response
  try {
    response = await fetch(`${API_URL}/api/v1/analyses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirements }),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new AnalysisError('network', 'The server could not be reached. Check your connection.')
  }

  const body = await response.json().catch(() => null)
  if (response.ok && body?.report) return body
  throw new AnalysisError(
    body?.error?.code ?? 'unknown',
    body?.error?.message ?? 'The server returned an unexpected answer.',
    body?.error?.retry_after_seconds ?? null,
  )
}
