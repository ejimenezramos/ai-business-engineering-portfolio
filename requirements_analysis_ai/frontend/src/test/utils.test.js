import { SAMPLE_ANALYSIS, SAMPLE_REQUIREMENTS } from '../data/sample.js'
import { dayNumber, formatDays, stageEffort } from '../utils/days.js'
import { readRanges, splitTotal } from '../utils/effortRanges.js'
import { toMarkdown } from '../utils/reportMarkdown.js'
import { validateRequirements } from '../utils/validate.js'

const items = (...efforts) => efforts.map((effort) => ({ item: 'x', effort }))

test('formats days', () => {
  expect(formatDays({ min: 1, max: 2.5 })).toBe('1–2.5 days')
  expect(formatDays({ min: 1, max: 1 })).toBe('1 day')
  expect(formatDays({ min: 0.5, max: 0.5 })).toBe('0.5 days')
  expect([0, 0.5, 1, 1.5, 3].map(dayNumber)).toEqual([1, 1, 1, 2, 3])
})

test('adds up a stage only when every task has figures', () => {
  const task = { effort: { min: 1, max: 2 } }
  expect(stageEffort({ tasks: [task, task] })).toEqual({ min: 2, max: 4 })
  expect(stageEffort({ tasks: [task, { effort: null }] })).toBeNull()
})

test('the example adds up to the 15-25 days Gemini gave', () => {
  expect(SAMPLE_ANALYSIS.plan.development).toEqual({ min: 15, max: 25 })
})

test('draws written ranges only when every entry can be read in one unit', () => {
  expect(readRanges(items('3–5 days', '2 to 4 days', '1 day')).max).toBe(5)
  expect(readRanges(items('3-5 días', '2 días')).max).toBe(5)
  expect(readRanges(items('3-5 days', '1 week'))).toBeNull()
  expect(readRanges(items('3-5 days', 'depends on the team'))).toBeNull()
})

test('splits the total without losing text', () => {
  expect(splitTotal('3 to 5 weeks (approx. 20 days).')).toEqual({
    headline: '3 to 5 weeks',
    detail: 'approx. 20 days',
  })
  expect(splitTotal('Between 2 and 3 weeks').detail).toBeNull()
})

test('the Markdown report keeps every piece of the analysis', () => {
  const markdown = toMarkdown({ ...SAMPLE_ANALYSIS, requirements: SAMPLE_REQUIREMENTS })
  const { stages, estimation, risks } = SAMPLE_ANALYSIS.report
  const texts = [
    ...stages.flatMap((s) => [
      s.name,
      s.uat_focus,
      ...s.tasks.map((t) => `${t.description} (${formatDays(t.effort)})`),
    ]),
    ...estimation.assumptions,
    ...risks.flatMap((r) => [r.topic, r.detail]),
    '| Data Modeling | Day 3–5 | Not needed | Day 4–6 |',
  ]
  for (const text of texts) expect(markdown).toContain(text)
})

test('validates the input', () => {
  expect(validateRequirements('  \n')).toMatch(/enter the business/i)
  expect(validateRequirements('123456789012')).toMatch(/at least one sentence/)
  expect(validateRequirements('a'.repeat(8001))).toMatch(/1 characters over/)
  expect(validateRequirements('Los usuarios deben registrar incidencias.')).toBeNull()
})
