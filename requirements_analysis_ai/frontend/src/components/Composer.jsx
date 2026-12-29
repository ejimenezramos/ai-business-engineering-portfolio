import { ArrowRight, Eraser, LoaderCircle, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EXAMPLES } from '../data/examples.js'
import { SERVICES } from '../data/services.js'
import { MAX_CHARS, validateRequirements } from '../utils/validate.js'
import ConnectDialog from './ConnectDialog.jsx'

export default function Composer({ text, onTextChange, onAnalyze, onCancel, isLoading, autoFocus }) {
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [connecting, setConnecting] = useState(null)
  const field = useRef(null)
  const undoButton = useRef(null)
  const length = text.trim().length
  const isOver = length > MAX_CHARS

  useEffect(() => {
    if (autoFocus) field.current.focus()
  }, [autoFocus])

  // Undo takes the focus from the button that has just disappeared.
  useEffect(() => {
    if (notice?.focus) undoButton.current?.focus()
  }, [notice])

  function change(value) {
    onTextChange(value)
    setError(null)
    setNotice(null)
  }

  function replace(value, { message, alwaysSay = false, focus = false }) {
    const previous = text
    change(value)
    const canUndo = Boolean(previous.trim()) && previous !== value
    if (canUndo || alwaysSay) setNotice({ message, focus, undo: canUndo ? previous : null })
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
    <>
      <form aria-label="Requirements" onSubmit={submit} noValidate>
        <div
          className={`rounded-[1.75rem] border-2 bg-surface p-2.5 text-ink ${error ? 'border-risk' : 'border-ink dark:border-control'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 pt-1.5">
            <label htmlFor="requirements" className="text-lg font-extrabold">
              Business requirements
            </label>
            <div role="group" aria-label="Import from" className="flex flex-wrap items-center gap-2">
              <span aria-hidden className="text-[0.9375rem] text-muted">
                Import from
              </span>
              {Object.entries(SERVICES).map(([id, { name, icon }]) => (
                <button
                  key={id}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setConnecting(id)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-3.5 font-bold transition-colors hover:border-control hover:bg-sunken"
                >
                  <img src={icon} alt="" className="size-5" />
                  {name}
                </button>
              ))}
            </div>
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
            placeholder="Employees need to request holidays online, and their manager must approve each request…"
            className="mt-2 block min-h-40 w-full resize-y rounded-2xl bg-transparent px-3 py-2 text-lg leading-relaxed placeholder:text-muted"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pl-3">
            <div className="flex items-center gap-2">
              <p
                id="requirements-count"
                className={`text-[0.9375rem] tabular-nums ${isOver ? 'font-semibold text-risk' : 'text-muted'}`}
              >
                {length.toLocaleString('en')} of {MAX_CHARS.toLocaleString('en')} characters
              </p>
              {text && (
                <button
                  type="button"
                  onClick={() => replace('', { message: 'Text cleared.', focus: true })}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[0.9375rem] font-semibold hover:bg-sunken"
                >
                  <Eraser aria-hidden size={16} />
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap-reverse gap-2 max-sm:w-full">
              {isLoading && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="min-h-14 rounded-full px-5 font-bold hover:bg-sunken"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                aria-disabled={isLoading}
                className="flex min-h-14 grow items-center justify-center gap-2.5 rounded-full bg-action px-7 text-lg font-extrabold text-on-action transition-colors hover:bg-action-hover aria-disabled:cursor-progress"
              >
                {isLoading ? 'Analyzing requirements' : 'Analyze requirements'}
                {isLoading ? (
                  <LoaderCircle aria-hidden size={21} className="animate-spin" />
                ) : (
                  <ArrowRight aria-hidden size={21} strokeWidth={2.6} />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 min-h-6 px-1">
          {error && (
            <p id="requirements-error" role="alert" className="font-bold text-risk">
              {error}
            </p>
          )}
          {!error && notice && (
            <p role="status" className="font-semibold">
              {notice.message}{' '}
              {notice.undo && (
                <button
                  ref={undoButton}
                  type="button"
                  onClick={() => {
                    change(notice.undo)
                    field.current.focus()
                  }}
                  className="inline-flex min-h-6 items-center gap-1 rounded px-1 underline underline-offset-4"
                >
                  <Undo2 aria-hidden size={15} />
                  Undo
                </button>
              )}
            </p>
          )}
          <p id="requirements-help" className={error || notice ? 'sr-only' : 'text-stage-muted'}>
            Write in any language. The text goes to Google Gemini and, if it is not in English, to a
            translation service first, so leave out confidential data.
          </p>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2.5 px-1 text-stage-muted">Or try a fictional example</legend>
          <div className="flex flex-wrap gap-2.5">
            {EXAMPLES.map(({ name, icon: Icon, text: example }) => (
              <button
                key={name}
                type="button"
                onClick={() => replace(example, { message: 'Your text was replaced.' })}
                className="flex min-h-12 items-center gap-2.5 rounded-full border border-stage-line px-4 font-bold transition-colors hover:bg-ink hover:text-canvas"
              >
                <Icon aria-hidden size={20} className="shrink-0" />
                {name}
              </button>
            ))}
          </div>
        </fieldset>
      </form>

      {connecting && (
        <ConnectDialog
          initialService={connecting}
          onClose={() => setConnecting(null)}
          onImport={(requirements, id) => {
            setConnecting(null)
            replace(requirements, { message: `Loaded from ${id}, a sample record.`, alwaysSay: true })
          }}
        />
      )}
    </>
  )
}
