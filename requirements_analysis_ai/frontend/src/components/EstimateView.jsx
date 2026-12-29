import { Info, Pin } from 'lucide-react'
import { formatDays, stageEffort, sumRanges } from '../utils/days.js'
import { readRanges } from '../utils/effortRanges.js'
import { PHASES } from '../utils/phases.js'
import InlineText from './InlineText.jsx'

function Points({ title, items }) {
  return (
    <section className="mt-12">
      <h3 className="mb-4 text-2xl font-extrabold tracking-tight">{title}</h3>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3 rounded-xl bg-accent-soft p-5">
            <Pin aria-hidden size={19} className="mt-0.5 shrink-0 text-accent" />
            <span className="min-w-0 wrap-anywhere">
              <InlineText>{item}</InlineText>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Work per stage, stacked by phase and drawn with the highest estimate. */
function EffortByStage({ stages, plan }) {
  const rows = stages.map((stage) => {
    const parts = { development: stageEffort(stage), uat: stage.uat, production: stage.production }
    return { name: stage.name ?? 'Tasks', parts, total: sumRanges(Object.values(parts)) }
  })
  const max = Math.max(...rows.map((r) => r.total.max))
  const total = sumRanges([plan.development, plan.uat, plan.production])
  return (
    <section>
      <h3 className="text-3xl font-extrabold tracking-tight">{formatDays(total)} of work in total</h3>
      <p className="mt-2 max-w-[75ch] text-muted">
        It is more than the length of the plan because a stage is built while the previous one is in
        UAT. The bars show the highest estimate.
      </p>
      <dl className="mt-6 space-y-4">
        {rows.map(({ name, parts, total: sum }, index) => (
          <div key={index} className="grid items-center gap-x-6 gap-y-1.5 md:grid-cols-[17rem_minmax(0,1fr)]">
            <dt className="font-semibold wrap-anywhere">{name}</dt>
            <dd className="flex items-center gap-3">
              <span aria-hidden className="flex h-8 gap-0.5" style={{ width: `${(sum.max / max) * 78}%` }}>
                {PHASES.map(
                  ({ key, fill }) =>
                    parts[key].max > 0 && (
                      <span
                        key={key}
                        className={`min-w-1 basis-0 rounded-sm ${fill}`}
                        style={{ flexGrow: parts[key].max }}
                      />
                    ),
                )}
              </span>
              <span className="font-display font-bold whitespace-nowrap tabular-nums">{formatDays(sum)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-muted">
        {PHASES.map(({ key, label, icon: Icon, fill }) => (
          <li key={key} className="flex items-center gap-2">
            <span className={`grid size-6 place-items-center rounded ${fill}`}>
              <Icon aria-hidden size={14} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The breakdown as Gemini wrote it, when there are no figures per task. */
function WrittenBreakdown({ items }) {
  const scale = readRanges(items)
  return (
    <section>
      <h3 className="text-2xl font-extrabold tracking-tight">Breakdown</h3>
      {scale && (
        <p className="mt-1 text-muted">Each bar runs from the lowest to the highest estimate.</p>
      )}
      <dl className="mt-3 border-t border-line">
        {items.map(({ item, effort }, index) => {
          const range = scale?.ranges[index]
          return (
            <div
              key={index}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,auto)] items-center gap-x-6 gap-y-2 border-b border-line py-3.5"
            >
              <dt className="wrap-anywhere">{item}</dt>
              <dd className="text-right font-display font-bold tabular-nums">{effort}</dd>
              {range && (
                <dd aria-hidden className="relative col-span-2 h-3 rounded-sm bg-sunken">
                  <span
                    className="absolute inset-y-0 min-w-1 rounded-sm bg-build"
                    style={{
                      left: `${(range.low / scale.max) * 100}%`,
                      right: `${100 - (range.high / scale.max) * 100}%`,
                    }}
                  />
                </dd>
              )}
            </div>
          )
        })}
      </dl>
    </section>
  )
}

export default function EstimateView({ stages, estimation, plan }) {
  const { total, breakdown, assumptions, notes } = estimation
  if (!plan && !total && breakdown.length + assumptions.length + notes.length === 0) {
    return <p className="text-muted">No estimation provided.</p>
  }
  return (
    <>
      {plan && <EffortByStage stages={stages} plan={plan} />}
      {!plan && breakdown.length > 0 && <WrittenBreakdown items={breakdown} />}
      {assumptions.length > 0 && <Points title="What the estimate assumes" items={assumptions} />}
      {notes.length > 0 && <Points title="Notes" items={notes} />}
      <p className="mt-10 flex max-w-[80ch] gap-3 text-muted">
        <Info aria-hidden size={20} className="mt-0.5 shrink-0 text-accent" />
        Indicative figures generated by AI. Use them to start the conversation, not as a commitment:
        the team that builds it should review them.
      </p>
    </>
  )
}
