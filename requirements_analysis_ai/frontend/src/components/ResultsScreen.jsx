import { Check, Copy, Download, ListChecks, MessageCircleQuestion, Scale } from 'lucide-react'
import { useRef, useState } from 'react'
import { formatDays, sumRanges } from '../utils/days.js'
import { toMarkdown } from '../utils/reportMarkdown.js'
import ChangeRequestDialog from './ChangeRequestDialog.jsx'
import EstimateView from './EstimateView.jsx'
import PlanBand from './PlanBand.jsx'
import RisksView from './RisksView.jsx'
import StagesView from './StagesView.jsx'

const plural = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`

function summarize({ report: { stages, risks }, plan }) {
  const tasks = stages.reduce((sum, stage) => sum + stage.tasks.length, 0)
  return {
    tasks: tasks ? `${plural(tasks, 'task')} in ${plural(stages.length, 'stage')}` : 'None identified',
    estimate: plan
      ? `${formatDays(sumRanges([plan.development, plan.uat, plan.production]))} of work`
      : 'As written by Gemini',
    risks: risks.length ? `${plural(risks.length, 'point')} to clarify` : 'None identified',
  }
}

function ActionButton({ icon: Icon, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-control px-4 font-semibold hover:bg-sunken"
    >
      <Icon aria-hidden size={18} />
      {children}
    </button>
  )
}

export default function ResultsScreen({ analysis, announce, tickets, onCreateTicket }) {
  const { report, plan, requirements, model } = analysis
  const [selected, setSelected] = useState('tasks')
  const [copied, setCopied] = useState(false)
  const [openTask, setOpenTask] = useState(null)
  const tabRefs = useRef({})
  const summary = summarize(analysis)

  const tabs = [
    {
      id: 'tasks',
      title: 'Technical tasks',
      icon: ListChecks,
      view: (
        <StagesView
          stages={report.stages}
          plan={plan}
          tickets={tickets}
          onOpenTicket={(stageIndex, taskIndex) => setOpenTask({ stageIndex, taskIndex })}
        />
      ),
    },
    {
      id: 'estimate',
      title: 'Effort estimate',
      icon: Scale,
      view: <EstimateView stages={report.stages} estimation={report.estimation} plan={plan} />,
    },
    {
      id: 'risks',
      title: 'Risks and ambiguities',
      icon: MessageCircleQuestion,
      view: <RisksView risks={report.risks} />,
    },
  ]

  function onKeyDown(event) {
    const index = tabs.findIndex((t) => t.id === selected)
    const target = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    const next = tabs[(target + tabs.length) % tabs.length].id
    setSelected(next)
    tabRefs.current[next].focus()
  }

  function showStage(index) {
    setSelected('tasks')
    // After the tab is painted.
    requestAnimationFrame(() => {
      const card = document.getElementById(`stage-${index}`)
      card?.scrollIntoView?.({ block: 'start' })
      card?.querySelector('h3').focus({ preventScroll: true })
    })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(toMarkdown(analysis))
      setCopied(true)
      announce('Report copied as Markdown.')
      setTimeout(() => setCopied(false), 2500)
    } catch {
      announce('The browser did not allow copying.', { visible: true })
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([toMarkdown(analysis)], { type: 'text/markdown' }))
    Object.assign(document.createElement('a'), { href: url, download: 'requirements-analysis.md' }).click()
    URL.revokeObjectURL(url)
  }

  return (
    <main>
      <div className="bg-stage">
        <PlanBand analysis={analysis} onSelectStage={showStage} />
      </div>

      <div className="mx-auto max-w-[92rem] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div
          role="tablist"
          aria-label="Analysis sections"
          onKeyDown={onKeyDown}
          className="grid gap-3 sm:grid-cols-3"
        >
          {tabs.map(({ id, title, icon: Icon }) => (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[id] = node
              }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={selected === id}
              aria-controls={`panel-${id}`}
              tabIndex={selected === id ? 0 : -1}
              onClick={() => setSelected(id)}
              className="group flex items-center gap-4 rounded-3xl border-2 border-line bg-surface px-5 py-4 text-left transition-colors hover:border-control aria-selected:border-ink aria-selected:bg-ink aria-selected:text-canvas"
            >
              <Icon
                aria-hidden
                size={30}
                strokeWidth={1.8}
                className="shrink-0 text-accent group-aria-selected:text-canvas"
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-xl leading-tight font-extrabold">{title}</span>
                <span className="text-muted group-aria-selected:text-canvas">{summary[id]}</span>
              </span>
            </button>
          ))}
        </div>

        {tabs.map(({ id, view }) => (
          <div
            key={id}
            role="tabpanel"
            id={`panel-${id}`}
            aria-labelledby={`tab-${id}`}
            tabIndex={0}
            hidden={selected !== id}
            className="mt-8 animate-[appear_0.25s_ease-out] rounded-sm outline-offset-8"
          >
            {view}
          </div>
        ))}

        <footer className="mt-14 flex flex-wrap items-start justify-between gap-6 border-t border-line pt-7">
          <details className="max-w-[80ch] min-w-0 grow basis-96">
            <summary className="w-fit cursor-pointer rounded py-2 font-semibold">
              Requirements analyzed
            </summary>
            <p className="mt-2 whitespace-pre-line text-muted wrap-anywhere">{requirements}</p>
            {model && <p className="mt-3 text-muted">Answered by {model}.</p>}
          </details>
          <div className="flex flex-wrap gap-3">
            <ActionButton icon={copied ? Check : Copy} onClick={copy}>
              {copied ? 'Copied' : 'Copy report'}
            </ActionButton>
            {!__PREVIEW__ && (
              <ActionButton icon={Download} onClick={download}>
                Download .md
              </ActionButton>
            )}
          </div>
        </footer>
      </div>

      {openTask && (
        <ChangeRequestDialog
          analysis={analysis}
          {...openTask}
          ticket={tickets[`${openTask.stageIndex}-${openTask.taskIndex}`]}
          onCreate={() => onCreateTicket(`${openTask.stageIndex}-${openTask.taskIndex}`)}
          onClose={() => setOpenTask(null)}
        />
      )}
    </main>
  )
}
