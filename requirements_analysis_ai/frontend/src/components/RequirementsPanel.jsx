import { FileText, LoaderCircle, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EXAMPLES } from '../data/examples.js'
import { MAX_CHARS, validateRequirements } from '../utils/validate.js'

export default function RequirementsPanel({ text, onTextChange, onAnalyze, isLoading }) {
  const [error, setError] = useState(null)
  const [undo, setUndo] = useState(null)
  const field = useRef(null)
  const length = text.trim().length
  const isOver = length > MAX_CHARS

  // The Undo button takes focus from the control that disappears.
  const undoButton = useRef(null)
  useEffect(() => {
    if (undo?.focus) undoButton.current?.focus()
  }, [undo])

  function change(value) {
    onTextChange(value)
    setError(null)
    setUndo(null)
  }

  function replace(value, message, focus = false) {
    const previous = text
    change(value)
    if (previous.trim() && previous !== value) setUndo({ text: previous, message, focus })
  }

  function submit(event) {
    event?.preventDefault()
    if (isLoading) return
    const problem = validateRequirements(text)
    setError(problem)
    if (problem) field.current.focus()
    else onAnalyze(text.trim())
  }

  return (
    <form aria-label="Requirements" onSubmit={submit} noValidate className="flex grow flex-col gap-5">
      <div className="flex grow flex-col">
        <div className="mb-2 flex items-end justify-between gap-4">
          <label htmlFor="requirements" className="font-display text-lg font-bold">
            Business requirements
          </label>
          {text && (
            <button
              type="button"
              onClick={() => replace('', 'Text cleared.', true)}
              className="-my-1 min-h-8 rounded px-2 text-sm font-semibold underline underline-offset-4 hover:no-underline"
            >
              Clear
            </button>
          )}
        </div>
        <p id="requirements-help" className="mb-3 text-[0.9375rem] text-navy-muted">
          Describe who needs what, and why. Leave out confidential data: the text is sent to Google
          Gemini.
        </p>
        <textarea
          ref={field}
          id="requirements"
          value={text}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit(event)
          }}
          aria-describedby={`requirements-help requirements-count${error ? ' requirements-error' : ''}`}
          aria-invalid={Boolean(error)}
          aria-keyshortcuts="Control+Enter Meta+Enter"
          placeholder="Example: Employees need to request holidays online, and their manager must approve each request…"
          className={`min-h-56 w-full grow resize-y rounded-md border-2 bg-surface p-4 text-base leading-relaxed text-ink placeholder:text-muted lg:min-h-64 ${
            error ? 'border-risk' : 'border-transparent'
          }`}
        />
        <div className="mt-2 flex items-start justify-between gap-4 text-sm">
          <div className="min-h-6">
            {error && (
              <p id="requirements-error" role="alert" className="font-semibold text-[#ffc9b8]">
                {error}
              </p>
            )}
            {!error && undo && (
              <p role="status">
                {undo.message}{' '}
                <button
                  ref={undoButton}
                  type="button"
                  onClick={() => {
                    change(undo.text)
                    field.current.focus()
                  }}
                  className="inline-flex min-h-6 items-center gap-1 rounded px-1 font-semibold underline underline-offset-4"
                >
                  <Undo2 aria-hidden size={14} />
                  Undo
                </button>
              </p>
            )}
          </div>
          <p
            id="requirements-count"
            className={`shrink-0 tabular-nums ${isOver ? 'font-semibold text-[#ffc9b8]' : 'text-navy-muted'}`}
          >
            {length.toLocaleString('en')} of {MAX_CHARS.toLocaleString('en')} characters
          </p>
        </div>
      </div>

      <button
        type="submit"
        aria-disabled={isLoading}
        className="flex min-h-13 items-center justify-center gap-2.5 rounded-md bg-[#2a69e8] px-5 font-display text-lg font-bold text-white transition-colors hover:bg-[#1f59d0] active:bg-[#184bb4] aria-disabled:cursor-progress aria-disabled:bg-navy-line"
      >
        {isLoading && <LoaderCircle aria-hidden size={20} className="animate-spin" />}
        {isLoading ? 'Analyzing requirements' : 'Analyze requirements'}
      </button>

      <fieldset>
        <legend className="mb-2 text-sm text-navy-muted">Or start from a fictional example</legend>
        <ul className="divide-y divide-navy-line border-y border-navy-line">
          {EXAMPLES.map((example) => (
            <li key={example.name}>
              <button
                type="button"
                onClick={() => replace(example.text, 'Your text was replaced.')}
                className="flex min-h-11 w-full items-center gap-3 px-1 text-left font-medium hover:bg-navy-line/50"
              >
                <FileText aria-hidden size={17} className="shrink-0 text-navy-muted" />
                {example.name}
              </button>
            </li>
          ))}
        </ul>
      </fieldset>
    </form>
  )
}
