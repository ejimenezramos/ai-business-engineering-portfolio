import { useEffect, useState } from 'react'

export default function LoadingStatus({ startedAt }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [startedAt])

  return (
    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6">
      <h2 className="font-wide text-2xl font-extrabold">Gemini is reading your requirements</h2>
      <p className="text-stage-muted">
        {seconds < 25
          ? 'This usually takes less than a minute.'
          : 'Google is busy, so we are trying other Gemini models.'}{' '}
        <span className="tabular-nums">Elapsed: {seconds} s</span>
      </p>
    </div>
  )
}
