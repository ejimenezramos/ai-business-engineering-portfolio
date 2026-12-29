import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { errorCopy } from '../utils/errorCopy.js'
import Brief from './Brief.jsx'

function formatWait(seconds) {
  if (seconds < 60) return `${seconds} s`
  if (seconds < 3600) return `${Math.ceil(seconds / 60)} min`
  return `${Math.ceil(seconds / 3600)} h`
}

export default function ErrorState({ error, onRetry, onShowSample }) {
  const heading = useRef(null)
  const [wait, setWait] = useState(error.retryAfter ?? 0)
  const { title, text, mood, icon, final } = errorCopy(error)

  useEffect(() => {
    heading.current?.focus()
    const until = Date.now() + (error.retryAfter ?? 0) * 1000
    const update = () => setWait(Math.max(0, Math.ceil((until - Date.now()) / 1000)))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [error])

  return (
    <section aria-labelledby="error-title" className="rounded-[2rem] bg-surface p-6 sm:p-9">
      <Brief mood={mood} icon={icon} className="w-32 sm:w-40" />
      <h2
        id="error-title"
        ref={heading}
        tabIndex={-1}
        className="mt-6 font-wide text-3xl leading-[1.05] font-extrabold sm:text-4xl"
      >
        {title}
      </h2>
      <p className="mt-4 max-w-[60ch] text-lg">{text}</p>
      <p className="mt-2 text-muted">Your requirements are still in the text field.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {!final && (
          <button
            type="button"
            aria-disabled={wait > 0}
            onClick={() => wait === 0 && onRetry()}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-action px-5 text-lg font-bold text-on-action hover:bg-action-hover aria-disabled:cursor-not-allowed aria-disabled:bg-sunken aria-disabled:text-ink"
          >
            <RotateCcw aria-hidden size={19} />
            {wait > 0 ? `Try again in ${formatWait(wait)}` : 'Try again'}
          </button>
        )}
        <button
          type="button"
          onClick={onShowSample}
          className="min-h-12 rounded-full border border-control px-5 text-lg font-bold hover:bg-sunken"
        >
          See an example analysis
        </button>
      </div>
    </section>
  )
}
