import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import InlineText from './InlineText.jsx'

function TaskList({ tasks }) {
  return (
    <ul className="space-y-2.5">
      {tasks.map((task, index) => (
        <li key={index} className="flex gap-3">
          <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 bg-accent" />
          <span className="min-w-0 wrap-anywhere">
            <InlineText>{task}</InlineText>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function TasksView({ areas }) {
  const [closed, setClosed] = useState(() => new Set())
  const named = areas.filter((a) => a.area).length
  const allClosed = closed.size === named

  if (areas.length === 0) return <p className="text-muted">No tasks identified.</p>

  const toggle = (index) =>
    setClosed((current) => {
      const next = new Set(current)
      if (!next.delete(index)) next.add(index)
      return next
    })

  return (
    <>
      {named > 1 && (
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() =>
              setClosed(new Set(allClosed ? [] : areas.flatMap((a, i) => (a.area ? [i] : []))))
            }
            className="min-h-9 rounded px-2 text-sm font-semibold text-accent underline underline-offset-4 hover:no-underline"
          >
            {allClosed ? 'Expand all areas' : 'Collapse all areas'}
          </button>
        </div>
      )}
      <div className="border-t border-line">
        {areas.map(({ area, tasks }, index) =>
          area ? (
            <section
              key={index}
              className="grid gap-x-8 border-b border-line lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
            >
              <h3 className="text-lg leading-snug font-bold">
                <button
                  type="button"
                  aria-expanded={!closed.has(index)}
                  aria-controls={`area-${index}`}
                  onClick={() => toggle(index)}
                  className="flex min-h-11 w-full items-start gap-2 py-4 text-left hover:text-accent"
                >
                  <ChevronDown
                    aria-hidden
                    size={20}
                    className={`mt-0.5 shrink-0 text-accent transition-transform ${closed.has(index) ? '-rotate-90' : ''}`}
                  />
                  <span className="min-w-0 wrap-anywhere">{area}</span>
                </button>
              </h3>
              <div id={`area-${index}`} hidden={closed.has(index)} className="pb-5 pl-7 lg:py-4 lg:pl-0">
                <TaskList tasks={tasks} />
              </div>
              {closed.has(index) && (
                <p className="hidden py-4 text-muted lg:block">
                  {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} hidden
                </p>
              )}
            </section>
          ) : (
            <div key={index} className="border-b border-line py-4">
              <TaskList tasks={tasks} />
            </div>
          ),
        )}
      </div>
    </>
  )
}
