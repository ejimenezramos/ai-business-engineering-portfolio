import { useEffect, useState } from 'react'

export default function LoadingState({ startedAt, onCancel }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const tick = () => setSeconds(Math.floor((Date.now() - startedAt) / 1000))
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [startedAt])

  return (
    <section aria-labelledby="loading-title" className="max-w-3xl lg:pt-[8vh]">
      <h2 id="loading-title" className="text-3xl font-extrabold tracking-tight">
        Gemini is reading your requirements
      </h2>
      <p className="mt-3 text-lg text-muted">
        This usually takes less than a minute.{' '}
        <span className="tabular-nums">Elapsed: {seconds} s</span>
      </p>
      <div aria-hidden className="mt-8 h-1 overflow-hidden rounded-full bg-line">
        <div className="h-full w-2/5 animate-[scan_1.8s_ease-in-out_infinite] rounded-full bg-accent" />
      </div>
      <button
        type="button"
        onClick={onCancel}
        className="mt-8 min-h-11 rounded-md border border-control px-4 font-semibold hover:bg-sunken"
      >
        Cancel
      </button>
    </section>
  )
}
