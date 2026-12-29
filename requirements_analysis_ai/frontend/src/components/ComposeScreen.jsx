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
    <main className="mx-auto max-w-[92rem] px-5 pt-4 pb-14 sm:px-8 lg:px-12">
      {hasAnalysis && !isLoading && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 -ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-bold hover:bg-stage-deep"
        >
          <ArrowLeft aria-hidden size={18} />
          Back to the last analysis
        </button>
      )}
      <h2 className="font-wide text-[clamp(2.1rem,6.7vw,6.6rem)] leading-[0.94] font-black">
        Business request in. <br className="max-sm:hidden" />
        Delivery plan out.
      </h2>
      <div className="mt-8 grid items-start gap-x-10 gap-y-10 lg:mt-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Composer
          text={text}
          onTextChange={onTextChange}
          onAnalyze={onAnalyze}
          onCancel={onCancel}
          isLoading={isLoading}
          autoFocus={isEditing}
        />
        {status === 'error' ? (
          <ErrorState error={error} onRetry={onRetry} onShowSample={onShowSample} />
        ) : (
          <div>
            <FlowPicture isWorking={isLoading} />
            {isLoading ? (
              <LoadingStatus startedAt={startedAt} />
            ) : (
              <button
                type="button"
                onClick={onShowSample}
                className="mt-5 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-ink px-5 text-lg font-bold text-canvas hover:opacity-90"
              >
                <Play aria-hidden size={18} fill="currentColor" />
                See an example analysis
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
