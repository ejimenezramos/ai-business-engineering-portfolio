import { ArrowLeft, Play } from 'lucide-react'
import Composer from './Composer.jsx'
import ErrorState from './ErrorState.jsx'
import FlowPicture from './FlowPicture.jsx'
import LoadingStatus from './LoadingStatus.jsx'

export default function ComposeScreen({
  status,
  error,
  startedAt,
  hasAnalysis,
  isEditing,
  text,
  onTextChange,
  onAnalyze,
  onCancel,
  onRetry,
  onShowSample,
  onBack,
}) {
  const isLoading = status === 'loading'
  return (
    <main className="mx-auto grid max-w-[88rem] items-center gap-x-16 gap-y-12 px-5 pt-6 pb-14 sm:px-8 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:px-12 lg:pt-2">
      <div>
        {hasAnalysis && !isLoading && (
          <button
            type="button"
            onClick={onBack}
            className="mb-5 -ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold hover:bg-navy-line/50"
          >
            <ArrowLeft aria-hidden size={18} />
            Back to the last analysis
          </button>
        )}
        <h2 className="text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.03em] sm:text-6xl">
          From a business request to a delivery plan
        </h2>
        <p className="mt-4 mb-7 max-w-[56ch] text-lg text-navy-muted">
          Gemini turns it into technical tasks with their effort, a timeline up to production and the
          questions to settle first.
        </p>
        <Composer
          text={text}
          onTextChange={onTextChange}
          onAnalyze={onAnalyze}
          onCancel={onCancel}
          isLoading={isLoading}
          autoFocus={isEditing}
        />
      </div>

      <div>
        {isLoading && <LoadingStatus startedAt={startedAt} />}
        {status === 'error' ? (
          <ErrorState error={error} onRetry={onRetry} onShowSample={onShowSample} />
        ) : (
          <>
            <FlowPicture isWorking={isLoading} />
            {!isLoading && (
              <button
                type="button"
                onClick={onShowSample}
                className="mt-6 inline-flex min-h-12 items-center gap-2.5 rounded-xl border border-navy-line px-4 font-semibold transition-colors hover:border-build hover:bg-navy-line/40"
              >
                <Play aria-hidden size={18} className="text-build" />
                See an example analysis
              </button>
            )}
          </>
        )}
      </div>
    </main>
  )
}
