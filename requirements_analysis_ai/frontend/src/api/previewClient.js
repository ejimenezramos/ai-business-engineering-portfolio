// Used only by `npm run build:preview`. Stands in for the backend so the
// interface can be reviewed; it never claims to analyze new text.
import { SAMPLE_REPORT, SAMPLE_REQUIREMENTS } from '../data/sample.js'
import { AnalysisError } from './analysisClient.js'

export const OUTCOMES = {
  success: 'Successful analysis',
  rate_limited: 'Usage limit reached',
  ai_unavailable: 'Gemini not available',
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
  if (outcome === 'rate_limited') {
    throw new AnalysisError('rate_limited', 'You have reached the analysis limit for now.', 20)
  }
  if (outcome === 'ai_unavailable') {
    throw new AnalysisError('ai_unavailable', 'Gemini is not available right now. Try again in a moment.')
  }
  if (outcome === 'empty') {
    return {
      report: { tasks: [], estimation: { total: null, breakdown: [], assumptions: [], notes: [] }, risks: [] },
    }
  }
  if (requirements !== SAMPLE_REQUIREMENTS) {
    throw new AnalysisError(
      'preview_only',
      'This preview has no backend, so it cannot analyze new text. Use the “Incident management” example to see a recorded result.',
    )
  }
  return { report: SAMPLE_REPORT, isSample: true }
}
