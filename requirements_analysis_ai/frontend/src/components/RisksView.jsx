import { RISK_KINDS } from '../utils/riskKinds.js'
import InlineText from './InlineText.jsx'

function Point({ topic, detail }) {
  return (
    <li className="rounded-xl border border-line bg-surface p-5">
      {topic && <h4 className="mb-1.5 font-display text-lg leading-snug font-bold wrap-anywhere">{topic}</h4>}
      <p className="wrap-anywhere">
        <InlineText>{detail}</InlineText>
      </p>
    </li>
  )
}

/** One column per kind. Points that Gemini did not classify are listed apart. */
export default function RisksView({ risks }) {
  if (risks.length === 0) return <p className="text-muted">No risks identified.</p>
  const groups = Object.entries(RISK_KINDS)
    .map(([kind, meta]) => ({ ...meta, kind, points: risks.filter((r) => r.kind === kind) }))
    .filter((group) => group.points.length > 0)
  const unclassified = risks.filter((r) => !r.kind)

  return (
    <div className="space-y-8">
      {groups.length > 0 && (
        <div className="grid items-start gap-5 lg:auto-cols-fr lg:grid-flow-col">
          {groups.map(({ kind, title, hint, icon: Icon, style, points }) => (
            <section key={kind} aria-labelledby={`risk-${kind}`}>
              <div className={`mb-4 flex items-start gap-4 rounded-xl p-5 ${style}`}>
                <Icon aria-hidden size={34} strokeWidth={1.8} className="shrink-0" />
                <div>
                  <h3 id={`risk-${kind}`} className="text-xl leading-tight font-extrabold">
                    {title}
                  </h3>
                  <p className="mt-0.5">{hint}</p>
                </div>
              </div>
              <ul className="space-y-3">
                {points.map((point, index) => (
                  <Point key={index} {...point} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {unclassified.length > 0 && (
        <section>
          <h3 className="mb-4 text-xl font-extrabold">Points to clarify</h3>
          <ul className="grid gap-3 lg:grid-cols-2">
            {unclassified.map((point, index) => (
              <Point key={index} {...point} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
