import { Code, Moon, Sun } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { requestAnalysis as callBackend } from './api/analysisClient.js'
import * as preview from './api/previewClient.js'
import ErrorState from './components/ErrorState.jsx'
import IntroState from './components/IntroState.jsx'
import LoadingState from './components/LoadingState.jsx'
import PreviewBar from './components/PreviewBar.jsx'
import RequirementsPanel from './components/RequirementsPanel.jsx'
import ResultsView from './components/ResultsView.jsx'
import { SAMPLE_REPORT, SAMPLE_REQUIREMENTS } from './data/sample.js'
import { useAnalysis } from './hooks/useAnalysis.js'
import { useTheme } from './hooks/useTheme.js'

const SOURCE_URL = 'https://github.com/ejimenezramos/ai-business-engineering-portfolio'
const requestAnalysis = __PREVIEW__ ? preview.requestAnalysis : callBackend

const Logo = () => (
  <svg aria-hidden width="30" height="26" viewBox="0 0 30 26" fill="none" strokeWidth="3.4" strokeLinecap="round">
    <path d="M2 4h14M2 13h8M2 22h14" stroke="#fff" />
    <path d="M22 4h6M16 13h12M22 22h6" stroke="#6ea4ff" />
  </svg>
)

export default function App() {
  const [text, setText] = useState('')
  const [notice, setNotice] = useState({ text: '', visible: false })
  const [theme, toggleTheme] = useTheme()
  const { status, analysis, error, startedAt, analyze, cancel, show } = useAnalysis(requestAnalysis)
  const results = useRef(null)

  const announce = useCallback(
    (message, { visible = false } = {}) => setNotice({ text: message, visible }),
    [],
  )

  useEffect(() => {
    if (status === 'loading') announce('Analyzing the requirements.')
    if (status === 'success') announce('Analysis ready.')
    // On small screens the results sit below the form.
    if (status !== 'idle') results.current?.scrollIntoView?.({ block: 'nearest' })
  }, [status, announce])

  useEffect(() => {
    if (!notice.visible) return
    const timer = setTimeout(() => setNotice({ text: '', visible: false }), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <>
      <a
        href="#workspace"
        className="sr-only z-10 rounded-md bg-surface px-4 py-3 font-semibold text-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the results
      </a>
      {__PREVIEW__ && <PreviewBar />}
      <div className="lg:grid lg:grid-cols-[minmax(24rem,30rem)_minmax(0,1fr)]">
        <div className="on-navy bg-navy text-white">
          <div className="flex flex-col gap-8 px-5 py-6 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:py-7">
            <header className="flex items-center justify-between gap-4">
              <h1 className="flex items-center gap-3 text-xl font-extrabold tracking-tight">
                <Logo />
                AI Requirements Analyzer
              </h1>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Dark theme"
                  aria-pressed={theme === 'dark'}
                  title="Dark theme"
                  className="grid size-10 place-items-center rounded-md hover:bg-navy-line"
                >
                  {theme === 'dark' ? <Sun aria-hidden size={20} /> : <Moon aria-hidden size={20} />}
                </button>
                <a
                  href={SOURCE_URL}
                  aria-label="Source code on GitHub"
                  title="Source code on GitHub"
                  className="grid size-10 place-items-center rounded-md hover:bg-navy-line"
                >
                  <Code aria-hidden size={20} />
                </a>
              </div>
            </header>
            <RequirementsPanel
              text={text}
              onTextChange={setText}
              onAnalyze={analyze}
              isLoading={status === 'loading'}
            />
          </div>
        </div>

        <main
          id="workspace"
          ref={results}
          tabIndex={-1}
          className="scroll-mt-0 px-5 py-9 sm:px-8 lg:min-h-dvh lg:px-12 lg:py-10 xl:px-16"
        >
          <div className="mx-auto max-w-5xl space-y-9">
            {status === 'loading' && <LoadingState startedAt={startedAt} onCancel={cancel} />}
            {status === 'error' && <ErrorState error={error} onRetry={() => analyze(text.trim())} />}
            {status !== 'loading' &&
              (analysis ? (
                <ResultsView
                  key={analysis.generated_at ?? 'sample'}
                  analysis={analysis}
                  isOutdated={!analysis.isSample && text.trim() !== analysis.requirements}
                  autoFocus={status === 'success'}
                  announce={announce}
                />
              ) : (
                status === 'idle' && (
                  <IntroState
                    onShowSample={() => {
                      if (!text.trim()) setText(SAMPLE_REQUIREMENTS)
                      show({ report: SAMPLE_REPORT, requirements: SAMPLE_REQUIREMENTS, isSample: true })
                    }}
                  />
                )
              ))}
          </div>
        </main>
      </div>
      <p
        role="status"
        className={
          notice.visible
            ? 'fixed bottom-5 left-1/2 -translate-x-1/2 rounded-md bg-ink px-4 py-3 text-canvas'
            : 'sr-only'
        }
      >
        {notice.text}
      </p>
    </>
  )
}
