import { useState } from 'react'
import { RISK_KINDS } from '../utils/riskKinds.js'
import InlineText from './InlineText.jsx'

function Kind({ kind }) {
  const { label, icon: Icon, style } = RISK_KINDS[kind]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-sm font-semibold ${style}`}>
      <Icon aria-hidden size={16} />
      {label}
    </span>
  )
}

export default function RisksView({ risks }) {
  const [filter, setFilter] = useState('all')
  if (risks.length === 0) return <p className="text-muted">No risks identified.</p>

  const kinds = Object.keys(RISK_KINDS).filter((kind) => risks.some((r) => r.kind === kind))
  const visible = filter === 'all' ? risks : risks.filter((r) => r.kind === filter)
  const options = [['all', 'All'], ...kinds.map((kind) => [kind, RISK_KINDS[kind].label])]

  return (
    <>
      {kinds.length > 1 && (
        <fieldset className="mb-5 flex flex-wrap gap-2">
          <legend className="sr-only">Show</legend>
          {options.map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-10 cursor-pointer items-center rounded-md border border-control px-3 font-semibold hover:bg-sunken has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="risk-kind"
                className="sr-only"
                checked={filter === value}
                onChange={() => setFilter(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
      )}
      <ul className="border-t border-line">
        {visible.map(({ kind, topic, detail }, index) => (
          <li
            key={index}
            className="grid items-start gap-x-8 gap-y-2 border-b border-line py-5 lg:grid-cols-[minmax(0,1fr)_auto]"
          >
            <div className="max-w-[75ch] min-w-0 wrap-anywhere">
              {topic && <h3 className="mb-1 text-lg font-bold">{topic}</h3>}
              <p>
                <InlineText>{detail}</InlineText>
              </p>
            </div>
            {kind && (
              <div className="order-first lg:order-last">
                <Kind kind={kind} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
