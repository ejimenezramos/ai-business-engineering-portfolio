import { CircleCheck, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import servicenow from '../assets/brands/servicenow.svg'
import { buildChangeRequest } from '../utils/changeRequest.js'
import Dialog from './Dialog.jsx'

const LABELS = {
  short_description: 'Short description',
  type: 'Type',
  description: 'Description',
  implementation_plan: 'Implementation plan',
  test_plan: 'Test plan',
  risk_impact_analysis: 'Risk and impact analysis',
}

function Field({ label, children, wide, pending }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="mb-1 font-semibold">{label}</dt>
      <dd
        className={`min-h-11 rounded-xl px-4 py-2.5 whitespace-pre-line wrap-anywhere ${
          pending ? 'border border-dashed border-control text-muted' : 'bg-sunken'
        }`}
      >
        {children}
      </dd>
    </div>
  )
}

/** The ticket a task would become in ServiceNow. Creating it only changes this page. */
export default function ChangeRequestDialog({ analysis, stageIndex, taskIndex, ticket, onCreate, onClose }) {
  const [showsJson, setShowsJson] = useState(false)
  const { fields, planned } = buildChangeRequest(analysis, stageIndex, taskIndex)
  const { short_description, type, ...long } = fields
  const done = useRef(null)
  const wasCreated = useRef(Boolean(ticket))

  useEffect(() => {
    if (ticket && !wasCreated.current) done.current?.focus()
  }, [ticket])

  return (
    <Dialog
      title={
        <span className="flex items-center gap-3">
          <img src={servicenow} alt="" className="size-9 shrink-0" />
          {ticket ? 'Change request' : 'New change request'}
        </span>
      }
      onClose={onClose}
      className="max-w-3xl"
    >
      {ticket ? (
        <div
          ref={done}
          tabIndex={-1}
          className="mb-6 flex items-start gap-4 rounded-2xl bg-live p-5 text-on-live"
        >
          <CircleCheck aria-hidden size={28} className="shrink-0" />
          <p>
            <strong className="block text-xl font-extrabold">{ticket} created, in the simulation</strong>
            Nothing has been sent to ServiceNow. With a connected company, this ticket would now be in its
            change queue and the task would keep a link to it.
          </p>
        </div>
      ) : (
        <p className="mb-6 rounded-xl bg-ambiguity-soft px-4 py-3">
          <strong>Simulation.</strong> This MVP is not connected to ServiceNow. It shows how a task would fill
          in the ticket on its own.
        </p>
      )}

      {showsJson ? (
        <pre
          tabIndex={0}
          aria-label="Request to the ServiceNow API"
          className="overflow-x-auto rounded-2xl bg-[#04201c] p-5 text-sm leading-relaxed text-[#d6f5ea]"
        >
          {`POST /api/now/table/change_request\n\n${JSON.stringify(fields, null, 2)}`}
        </pre>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2">
          <Field label="Number" pending={!ticket}>
            {ticket ?? 'Assigned when it is created'}
          </Field>
          <Field label={LABELS.type}>{type === 'normal' ? 'Normal' : type}</Field>
          <Field label={LABELS.short_description} wide>
            {short_description}
          </Field>
          {Object.entries(long).map(([key, value]) => (
            <Field key={key} label={LABELS[key]} wide>
              {value}
            </Field>
          ))}
          <Field label="Planned dates" pending={!planned}>
            {planned ? `${planned} of the plan (highest estimate)` : 'To be set by the team'}
          </Field>
          <Field label="Assignment group" pending>
            To be set by the team
          </Field>
          <Field label="Backout plan" wide pending>
            To be written by the team
          </Field>
        </dl>
      )}

      <div className="sticky bottom-0 -mx-5 mt-7 -mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        <button
          type="button"
          aria-pressed={showsJson}
          onClick={() => setShowsJson(!showsJson)}
          className="min-h-11 rounded-full border border-control px-5 font-semibold hover:bg-sunken aria-pressed:bg-sunken"
        >
          See the API request
        </button>
        {ticket ? (
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-full bg-ink px-6 text-lg font-bold text-canvas hover:opacity-90"
          >
            Back to the plan
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreate}
            className="flex min-h-12 items-center gap-2.5 rounded-full bg-action px-6 text-lg font-bold text-on-action hover:bg-action-hover"
          >
            <Send aria-hidden size={19} />
            Simulate creation
          </button>
        )}
      </div>
    </Dialog>
  )
}
