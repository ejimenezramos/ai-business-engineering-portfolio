import { useState } from 'react'
import { OUTCOMES, setOutcome } from '../api/previewClient.js'

/** Only in preview builds: says what is not real and lets a reviewer reach every state. */
export default function PreviewBar() {
  const [value, setValue] = useState('success')
  return (
    <aside
      aria-label="Preview controls"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-ambiguity-soft px-5 py-2.5 text-sm text-ambiguity"
    >
      <p>
        <strong>Interface preview.</strong> No backend is connected and Gemini is not called.
      </p>
      <label className="flex items-center gap-2">
        Next “Analyze” shows
        <select
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setOutcome(event.target.value)
          }}
          className="min-h-8 rounded border border-current bg-surface px-2 text-ink"
        >
          {Object.entries(OUTCOMES).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </aside>
  )
}
