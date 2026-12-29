import { ArrowDown } from 'lucide-react'

const DELIVERABLES = [
  {
    title: 'Technical tasks',
    text: 'Concrete work for the engineering team, grouped by area.',
  },
  {
    title: 'Effort estimate',
    text: 'A rough range in days or weeks, with the assumptions behind it.',
  },
  {
    title: 'Risks and ambiguities',
    text: 'What could go wrong, what is unclear and what nobody has said yet.',
  },
]

export default function IntroState({ onShowSample }) {
  return (
    <section aria-labelledby="intro-title" className="max-w-3xl lg:pt-[8vh]">
      <h2 id="intro-title" className="text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl">
        From a business request to a technical brief
      </h2>
      <p className="mt-5 max-w-[60ch] text-lg text-muted">
        Paste what the business has asked for. Gemini reads it as a senior engineer would and
        returns three things to discuss before anyone starts building.
      </p>

      <dl className="mt-10 border-t-2 border-ink">
        {DELIVERABLES.map(({ title, text }) => (
          <div key={title} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[15rem_1fr] sm:gap-6">
            <dt className="font-display text-xl font-bold">{title}</dt>
            <dd className="text-muted">{text}</dd>
          </div>
        ))}
      </dl>

      <button
        type="button"
        onClick={onShowSample}
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-accent px-4 font-semibold text-accent hover:bg-accent-soft"
      >
        <ArrowDown aria-hidden size={18} />
        See a recorded example
      </button>
    </section>
  )
}
