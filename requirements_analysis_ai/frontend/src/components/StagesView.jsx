import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import servicenow from '../assets/brands/servicenow.svg'
import { dayNumber, formatDays, stageEffort } from '../utils/days.js'
import { PHASES } from '../utils/phases.js'
import InlineText from './InlineText.jsx'

/** One square per working day: solid up to the lowest estimate, striped up to the highest. */
function DayBlocks({ effort: { min, max } }) {
  if (max > 10) return null
  return (
    <span aria-hidden className="flex gap-1">
      {Array.from({ length: Math.ceil(max) }, (_, day) => {
        const share = (value) => Math.min(1, Math.max(0, value - day)) * 100
        return (
          <span key={day} className="relative size-4 overflow-hidden rounded-[3px] bg-sunken">
            <span
              className="absolute inset-y-0 left-0 bg-[repeating-linear-gradient(135deg,var(--build)_0_1.5px,transparent_1.5px_4px)]"
              style={{ width: `${share(max)}%` }}
            />
            <span className="absolute inset-y-0 left-0 bg-build" style={{ width: `${share(min)}%` }} />
          </span>
        )
      })}
    </span>
  )
}

function StageTimeline({ stage, effort, low, high }) {
  const efforts = { development: effort, uat: stage.uat, production: stage.production }
  const reached = (key) => {
    const [a, b] = [dayNumber(low[key].end), dayNumber(high[key].end)]
    return a === b ? `day ${a}` : `day ${a}–${b}`
  }
  const text = {
    development: `Delivered to test: ${reached('development')}`,
    uat: stage.uat.max === 0 ? 'No acceptance needed' : `Accepted: ${reached('uat')}`,
    production: `In production: ${reached('production')}`,
  }
  return (
    <ol className="flex gap-1.5 max-md:flex-col max-md:gap-3">
      {PHASES.map(({ key, label, icon: Icon, fill }) => {
        const skipped = efforts[key].max === 0
        return (
          <li
            key={key}
            className="min-w-0 basis-0 max-md:flex max-md:items-center max-md:gap-3 md:min-w-52"
            style={{ flexGrow: efforts[key].max }}
          >
            <div
              className={`flex h-10 items-center gap-2 px-3 font-bold max-md:w-36 max-md:shrink-0 md:rounded-md ${
                skipped ? 'border-2 border-dashed border-line text-muted' : fill
              } max-md:rounded-md`}
            >
              <Icon aria-hidden size={18} className="shrink-0" />
              <span className="whitespace-nowrap tabular-nums">
                {skipped ? 'None' : formatDays(efforts[key])}
              </span>
            </div>
            <div className="md:mt-2 md:pr-2">
              <p className="leading-snug font-semibold">{label}</p>
              <p className="text-[0.9375rem] leading-snug text-muted">{text[key]}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function TicketButton({ ticket, task, onOpen }) {
  const action = ticket ? 'View change request' : 'Create change request'
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${action}: ${task.description}`}
      onClick={onOpen}
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[0.9375rem] font-bold whitespace-nowrap transition-colors ${
        ticket ? 'border-live bg-live text-on-live' : 'border-control hover:bg-sunken'
      }`}
    >
      {ticket ? <Check aria-hidden size={18} /> : <img src={servicenow} alt="" className="size-5" />}
      {ticket ?? action}
    </button>
  )
}

function StageCard({ stage, index, plan, tickets, onOpenTicket }) {
  const [open, setOpen] = useState(true)
  const effort = stageEffort(stage)
  const count = `${stage.tasks.length} ${stage.tasks.length === 1 ? 'task' : 'tasks'}`
  return (
    <li
      id={`stage-${index}`}
      className="scroll-mt-6 overflow-hidden rounded-3xl border border-line bg-surface"
    >
      <div className="p-5 sm:p-7">
        <h3
          tabIndex={-1}
          className="flex items-baseline gap-3 font-wide text-2xl leading-tight font-extrabold sm:text-3xl"
        >
          <span aria-hidden className="text-accent tabular-nums">
            {index + 1}
          </span>
          <span className="min-w-0 wrap-anywhere">{stage.name ?? 'Tasks'}</span>
        </h3>
        {plan && (
          <div className="mt-5">
            <StageTimeline
              stage={stage}
              effort={effort}
              low={plan.lowest[index]}
              high={plan.highest[index]}
            />
          </div>
        )}
        {stage.uat_focus && (
          <p className="mt-4 text-muted">
            <span className="font-semibold text-ink">To check in UAT:</span>{' '}
            <InlineText>{stage.uat_focus}</InlineText>
          </p>
        )}
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`stage-${index}-tasks`}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center gap-2 border-t border-line px-5 text-left font-semibold -outline-offset-3 hover:bg-sunken sm:px-7"
      >
        <ChevronDown
          aria-hidden
          size={20}
          className={`text-accent transition-transform ${open ? '' : '-rotate-90'}`}
        />
        {count}
        {effort && <span className="font-normal text-muted">{formatDays(effort)} of development</span>}
      </button>
      <ul id={`stage-${index}-tasks`} hidden={!open} className="px-5 pb-3 sm:px-7">
        {stage.tasks.map((task, i) => (
          <li
            key={i}
            className="grid items-center gap-x-6 gap-y-3 border-t border-line py-4 lg:grid-cols-[minmax(0,1fr)_auto_14.5rem]"
          >
            <span className="max-w-[80ch] min-w-0 wrap-anywhere">
              <InlineText>{task.description}</InlineText>
            </span>
            {task.effort && (
              <span className="flex items-center gap-3 lg:justify-end">
                <DayBlocks effort={task.effort} />
                <span className="min-w-22 font-bold whitespace-nowrap tabular-nums lg:text-right">
                  {formatDays(task.effort)}
                </span>
              </span>
            )}
            <span className="lg:col-start-3 lg:justify-self-end">
              <TicketButton
                ticket={tickets[`${index}-${i}`]}
                task={task}
                onOpen={() => onOpenTicket(index, i)}
              />
            </span>
          </li>
        ))}
      </ul>
    </li>
  )
}

export default function StagesView({ stages, plan, tickets, onOpenTicket }) {
  if (stages.length === 0) return <p className="text-muted">No tasks identified.</p>
  return (
    <>
      {plan && (
        <p className="mb-5 flex flex-wrap items-center gap-x-2 text-muted">
          Each square is one working day: solid for the lowest estimate, striped up to the highest. Any task
          can become a ServiceNow change request, as a simulation.
        </p>
      )}
      <ol className="space-y-5">
        {stages.map((stage, index) => (
          <StageCard
            key={index}
            stage={stage}
            index={index}
            plan={plan}
            tickets={tickets}
            onOpenTicket={onOpenTicket}
          />
        ))}
      </ol>
    </>
  )
}
