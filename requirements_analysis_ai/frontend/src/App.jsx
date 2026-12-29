import { Code, Moon, PenLine, Sun } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { requestAnalysis as callBackend } from './api/analysisClient.js'
import * as preview from './api/previewClient.js'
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
  <svg aria-hidden className="shrink-0 max-[400px]:hidden" width="30" height="26" viewBox="0 0 30 26" fill="none" strokeWidth="3.6" strokeLinecap="round">
    <path d="M2 4h11M8 13h9M13 22h7" stroke="#6ea4ff" />
    <path d="M19 4h2M23 13h0.5M26 22h0" stroke="#ffc04a" />
    <path d="M27 4h0.5M28 13h0" stroke="#42d8a4" />
  </svg>
)

const headerButton =
  'grid size-11 place-items-center rounded-xl transition-colors hover:bg-navy-line/60'

export default function App() {
  const [text, setText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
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

  function start(requirements) {
    setIsEditing(false)
    analyze(requirements)
  }

  return (
    <div className={showsResults ? '' : 'on-navy min-h-dvh bg-navy text-white'}>
      {__PREVIEW__ && <PreviewBar />}
      <header className="on-navy bg-navy text-white">
        <div className="mx-auto flex min-h-20 max-w-[88rem] items-center justify-between gap-2 px-5 sm:px-8 lg:px-12">
          <h1 className="flex items-center gap-3 text-lg leading-tight font-extrabold tracking-tight sm:text-xl">
            <Logo />
            AI Requirements Analyzer
          </h1>
          <div className="flex items-center gap-1">
            {showsResults && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex sm:mr-2 min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-[#0f2747] hover:bg-[#dfe9fb] max-sm:px-3"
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
              className={headerButton}
            >
              {theme === 'dark' ? <Sun aria-hidden size={20} /> : <Moon aria-hidden size={20} />}
            </button>
            <a
              href={SOURCE_URL}
              aria-label="Source code on GitHub"
              title="Source code on GitHub"
              className={headerButton}
            >
              <Code aria-hidden size={20} />
            </a>
          </div>
        </div>
      </header>

      {showsResults ? (
        <ResultsScreen analysis={analysis} announce={announce} />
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
            ? 'fixed bottom-5 left-1/2 -translate-x-1/2 rounded-xl bg-ink px-4 py-3 text-canvas'
            : 'sr-only'
        }
      >
        {notice.text}
      </p>
    </div>
  )
}
