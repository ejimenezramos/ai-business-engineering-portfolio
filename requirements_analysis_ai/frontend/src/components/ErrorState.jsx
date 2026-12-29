import { Clock, RotateCcw, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const TITLES = {
  rate_limited: 'Usage limit reached',
  daily_limit: 'Daily limit reached',
  ai_rate_limited: 'Gemini usage limit reached',
  server_busy: 'The server is busy',
  network: 'No connection with the server',
  ai_timeout: 'The analysis took too long',
  ai_not_configured: 'The AI service is not configured',
  invalid_requirements: 'Check the requirements',
  requirements_too_long: 'The requirements are too long',
  preview_only: 'Not available in this preview',
}
const LIMITS = ['rate_limited', 'daily_limit', 'ai_rate_limited', 'server_busy']
// Trying again with the same text cannot help here.
const FINAL = ['invalid_requirements', 'requirements_too_long', 'preview_only', 'ai_not_configured']

function formatWait(seconds) {
  if (seconds < 60) return `${seconds} s`
  if (seconds < 3600) return `${Math.ceil(seconds / 60)} min`
  return `${Math.ceil(seconds / 3600)} h`
}

export default function ErrorState({ error, onRetry, onShowSample }) {
  const heading = useRef(null)
  const [wait, setWait] = useState(error.retryAfter ?? 0)

  useEffect(() => {
    heading.current?.focus()
    const until = Date.now() + (error.retryAfter ?? 0) * 1000
    const update = () => setWait(Math.max(0, Math.ceil((until - Date.now()) / 1000)))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [error])

  const Icon = LIMITS.includes(error.code) ? Clock : TriangleAlert
  return (
    <section
      aria-labelledby="error-title"
      className="on-surface flex gap-4 rounded-2xl bg-risk-soft p-6 text-ink sm:p-8"
    >
      <Icon aria-hidden size={26} className="mt-0.5 shrink-0 text-risk" />
      <div>
        <h2 id="error-title" ref={heading} tabIndex={-1} className="text-2xl font-bold">
          {TITLES[error.code] ?? 'The analysis could not be completed'}
        </h2>
        <p className="mt-2">{error.message}</p>
        <p className="mt-1">Your requirements are still in the text field.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {!FINAL.includes(error.code) && (
            <button
              type="button"
              aria-disabled={wait > 0}
              onClick={() => wait === 0 && onRetry()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-on-accent aria-disabled:cursor-not-allowed aria-disabled:bg-sunken aria-disabled:text-ink"
            >
              <RotateCcw aria-hidden size={18} />
              {wait > 0 ? `Try again in ${formatWait(wait)}` : 'Try again'}
            </button>
          )}
          <button
            type="button"
            onClick={onShowSample}
            className="min-h-11 rounded-xl border border-control px-4 font-semibold hover:bg-sunken"
          >
            See an example analysis
          </button>
        </div>
      </div>
    </section>
  )
}
