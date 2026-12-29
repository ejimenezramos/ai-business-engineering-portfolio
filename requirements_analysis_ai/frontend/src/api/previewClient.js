// Used only by `npm run build:preview`. Stands in for the backend so the
// interface can be reviewed; it never claims to analyze new text.
import { SAMPLE_ANALYSIS, SAMPLE_NOTE, SAMPLE_REQUIREMENTS } from '../data/sample.js'
import { AnalysisError } from './analysisClient.js'

export const OUTCOMES = {
  success: 'Successful analysis',
  ai_unavailable: 'Gemini overloaded',
  ai_quota_exhausted: 'Gemini quota used up',
  ai_rate_limited: 'Too many requests',
  ai_timeout: 'Gemini too slow',
  ai_blocked: 'Text blocked by Gemini',
  ai_bad_response: 'Unusable answer',
  empty: 'Empty result',
}

let outcome = 'success'
export const setOutcome = (value) => (outcome = value)

const wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Cancelled', 'AbortError'))
    })
  })

export async function requestAnalysis(requirements, { signal } = {}) {
  await wait(3000, signal)
  if (outcome !== 'success' && outcome !== 'empty') {
    throw new AnalysisError(outcome, '', outcome === 'ai_rate_limited' ? 20 : null)
  }
  if (outcome === 'empty') {
    return {
      report: {
        stages: [],
        estimation: { total: null, breakdown: [], assumptions: [], notes: [] },
        risks: [],
      },
      plan: null,
    }
  }
  if (requirements !== SAMPLE_REQUIREMENTS) {
    throw new AnalysisError(
      'preview_only',
      'This preview has no backend, so it cannot analyze new text. Use the “Incident management” example to see one.',
    )
  }
  return { ...SAMPLE_ANALYSIS, sampleNote: SAMPLE_NOTE }
}
