import { useEffect, useState } from 'react'

export default function LoadingStatus({ startedAt }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [startedAt])

  return (
    <div className="mb-7">
      <h2 className="text-2xl font-extrabold">Gemini is reading your requirements</h2>
      <p className="mt-1 text-navy-muted">
        This usually takes less than a minute. <span className="tabular-nums">Elapsed: {seconds} s</span>
      </p>
    </div>
  )
}
