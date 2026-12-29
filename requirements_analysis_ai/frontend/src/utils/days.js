const number = (value) => String(Math.round(value * 10) / 10)

/** { min: 1, max: 2.5 } -> "1–2.5" */
export const formatRange = ({ min, max }) => (min === max ? number(min) : `${number(min)}–${number(max)}`)

/** { min: 1, max: 2.5 } -> "1–2.5 days" */
export const formatDays = (range) => `${formatRange(range)} ${range.max === 1 ? 'day' : 'days'}`

/** The working day on which an elapsed time falls: 2.5 days in is day 3. */
export const dayNumber = (elapsed) => Math.max(1, Math.ceil(elapsed))

export const sumRanges = (ranges) =>
  ranges.reduce((sum, r) => ({ min: sum.min + r.min, max: sum.max + r.max }), { min: 0, max: 0 })

export const stageEffort = (stage) =>
  stage.tasks.every((t) => t.effort) ? sumRanges(stage.tasks.map((t) => t.effort)) : null
