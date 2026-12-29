import { Code, Moon, PenLine, Sun } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { requestAnalysis as callBackend } from './api/analysisClient.js'
import * as preview from './api/previewClient.js'
import { BriefShape } from './components/Brief.jsx'
import ComposeScreen from './components/ComposeScreen.jsx'
import PreviewBar from './components/PreviewBar.jsx'
import ResultsScreen from './components/ResultsScreen.jsx'
import { SAMPLE_ANALYSIS, SAMPLE_NOTE, SAMPLE_REQUIREMENTS } from './data/sample.js'
import { useAnalysis } from './hooks/useAnalysis.js'
import { useTheme } from './hooks/useTheme.js'

const SOURCE_URL =
  'https://github.com/ejimenezramos/ai-business-engineering-portfolio/tree/feature/requirements-analyzer-react-redesign/requirements_analysis_ai'
const requestAnalysis = __PREVIEW__ ? preview.requestAnalysis : callBackend

const Logo = () => (
  <svg aria-hidden className="shrink-0 max-[400px]:hidden" width="42" height="42" viewBox="-124 -124 248 248">
    <circle r="124" fill="#ff6b3d" />
    <g transform="scale(0.9)">
      <BriefShape />
    </g>
  </svg>
)

const roundButton = 'grid size-11 place-items-center rounded-full transition-colors hover:bg-stage-deep'

export default function App() {
  const [text, setText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  // Simulated ServiceNow tickets of the current analysis, by "stage-task".
  const [tickets, setTickets] = useState({})
  const [notice, setNotice] = useState({ text: '', visible: false })
  const [theme, toggleTheme] = useTheme()
  const { status, analysis, error, startedAt, analyze, cancel, show } = useAnalysis(requestAnalysis)
  const showsResults = status === 'success' && !isEditing

  const announce = useCallback(
    (message, { visible = false } = {}) => setNotice({ text: message, visible }),
    [],
  )

  useEffect(() => {
    if (status === 'loading') announce('Analyzing the requirements.')
    if (status === 'success') announce('Analysis ready.')
  }, [status, announce])

  useEffect(() => {
    window.scrollTo?.(0, 0)
  }, [showsResults])

  useEffect(() => {
    if (!notice.visible) return
    const timer = setTimeout(() => setNotice({ text: '', visible: false }), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  /** The title works as a home link: the text and the last analysis are kept. */
  function goToRequirements(event) {
    // Let the browser open a new tab when asked to.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    if (showsResults) setIsEditing(true)
    else document.getElementById('requirements').focus()
  }

  function start(requirements) {
    setIsEditing(false)
    setTickets({})
    analyze(requirements)
  }

  return (
    <div className={showsResults ? '' : 'min-h-dvh bg-stage'}>
      {__PREVIEW__ && <PreviewBar />}
      <header className={showsResults ? 'bg-(--stage-from)' : ''}>
        <div className="mx-auto flex min-h-20 max-w-[92rem] items-center justify-between gap-2 px-5 sm:px-8 lg:px-12">
          <h1 className="text-lg leading-tight font-extrabold sm:text-xl">
            <a
              href="/"
              title="Back to the requirements"
              onClick={goToRequirements}
              className="flex min-h-11 items-center gap-3 rounded-xl underline-offset-4 hover:underline"
            >
              <Logo />
              AI Requirements Analyzer
            </a>
          </h1>
          <div className="flex items-center gap-1">
            {showsResults && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex sm:mr-2 min-h-11 items-center gap-2 rounded-full bg-ink px-5 font-bold text-canvas hover:opacity-90 max-sm:px-3"
              >
                <PenLine aria-hidden size={18} />
                <span className="max-sm:sr-only">Edit requirements</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Dark theme"
              aria-pressed={theme === 'dark'}
              title="Dark theme"
              className={roundButton}
            >
              {theme === 'dark' ? <Sun aria-hidden size={20} /> : <Moon aria-hidden size={20} />}
            </button>
            <a
              href={SOURCE_URL}
              aria-label="Source code on GitHub"
              title="Source code on GitHub"
              className={roundButton}
            >
              <Code aria-hidden size={20} />
            </a>
          </div>
        </div>
      </header>

      {showsResults ? (
        <ResultsScreen
          analysis={analysis}
          announce={announce}
          tickets={tickets}
          onCreateTicket={(key) =>
            setTickets((current) => ({
              ...current,
              [key]: `DEMO-CHG-${String(Object.keys(current).length + 1).padStart(3, '0')}`,
            }))
          }
        />
      ) : (
        <ComposeScreen
          status={status}
          error={error}
          startedAt={startedAt}
          hasAnalysis={Boolean(analysis)}
          isEditing={isEditing}
          text={text}
          onTextChange={setText}
          onAnalyze={start}
          onCancel={cancel}
          onRetry={() => start(text.trim())}
          onShowSample={() => {
            if (!text.trim()) setText(SAMPLE_REQUIREMENTS)
            setIsEditing(false)
            setTickets({})
            show({ ...SAMPLE_ANALYSIS, requirements: SAMPLE_REQUIREMENTS, sampleNote: SAMPLE_NOTE })
          }}
          onBack={() => {
            setIsEditing(false)
            show(analysis)
          }}
        />
      )}

      <p
        role="status"
        className={
          notice.visible
            ? 'fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-ink px-5 py-3 font-semibold text-canvas'
            : 'sr-only'
        }
      >
        {notice.text}
      </p>
    </div>
  )
}
