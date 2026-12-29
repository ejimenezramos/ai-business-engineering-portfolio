import { dayNumber } from '../utils/days.js'
import { PHASES } from '../utils/phases.js'

const DAYS_PER_WEEK = 5

function weekMarks(total) {
  const weeks = Math.ceil(total / DAYS_PER_WEEK)
  const step = weeks <= 8 ? 1 : weeks <= 16 ? 2 : weeks <= 32 ? 4 : 13
  return Array.from({ length: Math.ceil(weeks / step) }, (_, i) => i * step)
}

function Bar({ phase, span, scale }) {
  const days = span.end - span.start
  if (days === 0) return null
  const share = (days / scale) * 100
  const Icon = phase.icon
  return (
    <div
      className={`absolute inset-y-1 flex items-center justify-center gap-1.5 overflow-hidden rounded-lg text-sm font-bold tabular-nums transition-[left,width] duration-500 ease-out ${phase.fill}`}
      style={{ left: `calc(${(span.start / scale) * 100}% + 1px)`, width: `calc(${share}% - 2px)` }}
    >
      {share > 9 && <Icon size={16} className="shrink-0 max-sm:hidden" />}
      {share > 6.5 && <span className="max-sm:hidden">{Math.round(days * 10) / 10}</span>}
    </div>
  )
}

/** Every stage on one calendar. Each row is a link to the stage's detail. */
export default function Timeline({ stages, plan, estimate, onSelectStage }) {
  const schedule = plan[estimate]
  // Fixed scale: switching estimates shows how much shorter the plan gets.
  const scale = plan.duration.max
  const marks = weekMarks(scale)
  const left = (week) => `${((week * DAYS_PER_WEEK) / scale) * 100}%`

  return (
    <div>
      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 left-0 lg:left-[17rem] lg:right-24"
        >
          {marks.map((week) => (
            <div
              key={week}
              style={{ left: left(week) }}
              className="absolute inset-y-0 border-l border-stage-line/70"
            >
              <span className="absolute top-0 left-1.5 text-sm whitespace-nowrap text-stage-muted">
                {week === 0 ? 'Week 1' : week + 1}
              </span>
            </div>
          ))}
        </div>

        <ol className="relative pt-8">
          {stages.map((stage, index) => {
            const { development, uat, production } = schedule[index]
            const inTest = dayNumber(development.end)
            const live = dayNumber(production.end)
            return (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => onSelectStage(index)}
                  className="group grid w-full items-center rounded-lg py-1 text-left hover:bg-stage-deep lg:grid-cols-[17rem_minmax(0,1fr)_6rem]"
                >
                  <span className="flex items-baseline gap-2.5 px-2 leading-snug font-semibold max-lg:pt-1.5">
                    <span aria-hidden className="w-4 shrink-0 text-right text-stage-muted tabular-nums">
                      {index + 1}
                    </span>
                    <span className="min-w-0 wrap-anywhere underline-offset-4 group-hover:underline">
                      {stage.name ?? 'Tasks'}
                    </span>
                  </span>
                  <span className="sr-only">
                    {`: in the test environment on day ${inTest}, UAT until day ${dayNumber(uat.end)}, in production on day ${live}`}
                  </span>
                  <span aria-hidden className="relative block h-11">
                    <span
                      className="absolute top-1/2 border-t-2 border-dashed border-stage-line"
                      style={{
                        left: `${(development.end / scale) * 100}%`,
                        width: `${((production.end - development.end) / scale) * 100}%`,
                      }}
                    />
                    {PHASES.map((phase) => (
                      <Bar key={phase.key} phase={phase} span={schedule[index][phase.key]} scale={scale} />
                    ))}
                    <span
                      className="absolute top-1/2 z-10 size-3.5 -translate-1/2 rotate-45 border-2 border-white bg-ink dark:border-[#04201c] dark:bg-white transition-[left] duration-500 ease-out"
                      style={{ left: `${(development.end / scale) * 100}%` }}
                    />
                  </span>
                  <span aria-hidden className="pl-3 text-sm text-stage-muted max-lg:hidden">
                    Live day {live}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-stage-muted">
        {PHASES.map(({ key, label, icon: Icon, fill }, index) => (
          <li key={key} className="flex items-center gap-2">
            <span className={`grid size-6 place-items-center rounded ${fill}`}>
              <Icon aria-hidden size={14} />
            </span>
            {label}
            {index === 0 && (
              <span className="ml-4 flex items-center gap-2.5">
                <span aria-hidden className="ml-1 size-3 rotate-45 bg-ink dark:bg-white" />
                Delivered to test
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
