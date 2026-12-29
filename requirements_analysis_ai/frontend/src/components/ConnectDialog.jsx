import { ArrowLeft, ArrowRight, Lock } from 'lucide-react'
import { useState } from 'react'
import { SERVICES, toRequirements } from '../data/services.js'
import Dialog from './Dialog.jsx'

function DisabledField({ label, value }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-semibold">{label}</span>
      <input
        type="text"
        disabled
        aria-describedby="connect-notice"
        placeholder={value}
        className="min-h-12 w-full cursor-not-allowed rounded-xl border border-line bg-sunken px-4 placeholder:text-muted"
      />
    </label>
  )
}

function SignIn({ service, onServiceChange, onBrowse }) {
  const { name, icon, addressLabel, address, userLabel, user, needs, recordName } = SERVICES[service]
  return (
    <>
      <fieldset className="mb-6 grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Service</legend>
        {Object.entries(SERVICES).map(([id, option]) => (
          <label
            key={id}
            className="flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border-2 border-line px-5 text-lg font-bold hover:border-control has-checked:border-ink has-checked:bg-sunken has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            <input
              type="radio"
              name="service"
              className="sr-only"
              checked={service === id}
              onChange={() => onServiceChange(id)}
            />
            <img src={option.icon} alt="" className="size-8" />
            {option.name}
          </label>
        ))}
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        <div className="space-y-4">
          <DisabledField label={addressLabel} value={address} />
          <DisabledField label={userLabel} value={user} />
          <DisabledField label="Password" value="••••••••••" />
          <button
            type="button"
            disabled
            aria-describedby="connect-notice"
            className="flex min-h-13 w-full cursor-not-allowed items-center justify-center gap-3 rounded-full border border-line bg-sunken px-5 text-lg font-bold text-muted"
          >
            <img src={icon} alt="" className="size-6" />
            Sign in with {name}
            <Lock aria-hidden size={18} />
          </button>
        </div>

        <div className="flex flex-col rounded-2xl bg-ambiguity-soft p-5 max-md:order-first sm:p-6">
          <h3 className="flex items-center gap-2.5 text-xl font-extrabold">
            <Lock aria-hidden size={20} className="shrink-0" />
            Sign-in is disabled in this MVP
          </h3>
          <div id="connect-notice" className="mt-3 mb-5 space-y-3">
            <p>
              A real connection depends on the company that uses the tool: {needs}. This demo is not connected
              to any company, so there is nothing to sign in to.
            </p>
            <p>
              The idea: sign in with your work account, choose a {recordName} and its description becomes the
              requirements to analyze.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowse}
            className="mt-auto flex min-h-12 items-center justify-center gap-2 rounded-full bg-action px-5 text-lg font-bold text-on-action hover:bg-action-hover"
          >
            Continue with sample data
            <ArrowRight aria-hidden size={20} />
          </button>
        </div>
      </div>
    </>
  )
}

function Browse({ service, onBack, onUse }) {
  const { name, icon, records } = SERVICES[service]
  const [selected, setSelected] = useState(records[0])
  return (
    <>
      <p className="mb-5 flex items-center gap-3 rounded-xl bg-ambiguity-soft px-4 py-3">
        <img src={icon} alt="" className="size-6 shrink-0" />
        <span>
          <strong>Simulation.</strong> These records are fictional and do not come from {name}.
        </span>
      </p>
      <div className="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Records</legend>
          {records.map((record) => (
            <label
              key={record.id}
              className="block cursor-pointer rounded-2xl border-2 border-line p-4 hover:border-control has-checked:border-ink has-checked:bg-sunken has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            >
              <input
                type="radio"
                name="record"
                className="sr-only"
                checked={selected === record}
                onChange={() => setSelected(record)}
              />
              <span className="flex flex-wrap items-center justify-between gap-2 text-[0.9375rem] text-muted">
                <span className="font-bold tabular-nums">{record.id}</span>
                <span>{record.state}</span>
              </span>
              <span className="mt-1 block leading-snug font-bold">{record.title}</span>
              <span className="mt-1 block text-[0.9375rem] text-muted">
                {record.kind}
                {record.language !== 'English' && `, written in ${record.language}`}
              </span>
            </label>
          ))}
        </fieldset>
        <section aria-label="Selected record" className="flex flex-col rounded-2xl border border-line p-5">
          <h3 className="text-xl leading-tight font-extrabold">{selected.title}</h3>
          <p className="mt-3 mb-5 max-h-72 overflow-y-auto whitespace-pre-line" tabIndex={0}>
            {selected.text}
          </p>
          <button
            type="button"
            onClick={() => onUse(selected)}
            className="mt-auto flex min-h-12 items-center justify-center gap-2 rounded-full bg-action px-5 text-lg font-bold text-on-action hover:bg-action-hover"
          >
            Use as requirements
          </button>
        </section>
      </div>
      <button
        type="button"
        onClick={onBack}
        className="mt-5 -ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold hover:bg-sunken"
      >
        <ArrowLeft aria-hidden size={18} />
        Back to sign-in
      </button>
    </>
  )
}

/** Shows how the import from ServiceNow or Jira will work. Nothing is connected. */
export default function ConnectDialog({ initialService, onClose, onImport }) {
  const [service, setService] = useState(initialService)
  const [isBrowsing, setIsBrowsing] = useState(false)
  const { name, recordName } = SERVICES[service]
  return (
    <Dialog
      title={isBrowsing ? `Choose a ${name} ${recordName}` : 'Import requirements from your company'}
      onClose={onClose}
    >
      {isBrowsing ? (
        <Browse
          service={service}
          onBack={() => setIsBrowsing(false)}
          onUse={(record) => onImport(toRequirements(record), record.id)}
        />
      ) : (
        <SignIn service={service} onServiceChange={setService} onBrowse={() => setIsBrowsing(true)} />
      )}
    </Dialog>
  )
}
