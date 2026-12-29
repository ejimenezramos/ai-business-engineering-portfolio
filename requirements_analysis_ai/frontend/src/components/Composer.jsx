import { ArrowRight, Eraser, LoaderCircle, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EXAMPLES } from '../data/examples.js'
import { MAX_CHARS, validateRequirements } from '../utils/validate.js'

export default function Composer({ text, onTextChange, onAnalyze, onCancel, isLoading, autoFocus }) {
  const [error, setError] = useState(null)
  const [undo, setUndo] = useState(null)
  const field = useRef(null)
  const undoButton = useRef(null)
  const length = text.trim().length
  const isOver = length > MAX_CHARS

  useEffect(() => {
    if (autoFocus) field.current.focus()
  }, [autoFocus])

  // Undo takes the focus from the button that has just disappeared.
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
    event.preventDefault()
    if (isLoading) return
    const problem = validateRequirements(text)
    setError(problem)
    if (problem) field.current.focus()
    else onAnalyze(text.trim())
  }

  return (
    <form aria-label="Requirements" onSubmit={submit} noValidate>
      <div
        className={`on-surface rounded-2xl bg-surface p-2 text-ink shadow-[0_30px_70px_-25px_rgb(0_0_0/0.65)] ring-2 ${
          error ? 'ring-risk' : 'ring-transparent'
        }`}
      >
        <div className="flex min-h-11 items-center justify-between gap-4 pr-2 pl-4">
          <label htmlFor="requirements" className="font-display text-lg font-bold">
            Business requirements
          </label>
          {text && (
            <button
              type="button"
              onClick={() => replace('', 'Text cleared.', true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-muted hover:bg-sunken hover:text-ink"
            >
              <Eraser aria-hidden size={16} />
              Clear
            </button>
          )}
        </div>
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
          className="block min-h-48 w-full resize-y rounded-xl bg-transparent px-4 py-2 text-base leading-relaxed placeholder:text-muted"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 pl-4">
          <p
            id="requirements-count"
            className={`text-sm tabular-nums ${isOver ? 'font-semibold text-risk' : 'text-muted'}`}
          >
            {length.toLocaleString('en')} of {MAX_CHARS.toLocaleString('en')} characters
          </p>
          <div className="flex flex-wrap-reverse gap-2 max-sm:w-full">
            {isLoading && (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-12 rounded-xl px-4 font-semibold hover:bg-sunken"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              aria-disabled={isLoading}
              className="flex min-h-12 grow items-center justify-center gap-2 rounded-xl bg-[#1f62e6] px-5 font-display text-lg font-bold text-white transition-colors hover:bg-[#1850c4] aria-disabled:cursor-progress aria-disabled:bg-[#3c5a8c]"
            >
              {isLoading ? 'Analyzing requirements' : 'Analyze requirements'}
              {isLoading ? (
                <LoaderCircle aria-hidden size={20} className="animate-spin" />
              ) : (
                <ArrowRight aria-hidden size={20} />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 min-h-6 text-[0.9375rem]">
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
              <Undo2 aria-hidden size={15} />
              Undo
            </button>
          </p>
        )}
        <p id="requirements-help" className={error || undo ? 'sr-only' : 'text-navy-muted'}>
          Leave out confidential data: the text is sent to Google Gemini.
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2.5 text-[0.9375rem] text-navy-muted">Or try a fictional example</legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {EXAMPLES.map(({ name, icon: Icon, text: example }) => (
            <button
              key={name}
              type="button"
              onClick={() => replace(example, 'Your text was replaced.')}
              className="flex min-h-14 items-center gap-3 rounded-xl border border-navy-line px-3.5 py-2.5 text-left leading-tight font-semibold transition-colors hover:border-build hover:bg-navy-line/40"
            >
              <Icon aria-hidden size={22} className="shrink-0 text-build" />
              {name}
            </button>
          ))}
        </div>
      </fieldset>
    </form>
  )
}
