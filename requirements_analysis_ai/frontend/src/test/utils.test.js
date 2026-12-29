import { SAMPLE_REPORT, SAMPLE_REQUIREMENTS } from '../data/sample.js'
import { readRanges, splitTotal } from '../utils/effortRanges.js'
import { toMarkdown } from '../utils/reportMarkdown.js'
import { validateRequirements } from '../utils/validate.js'

const items = (...efforts) => efforts.map((effort) => ({ item: 'x', effort }))

test('draws ranges only when every entry can be read in one unit', () => {
  expect(readRanges(items('3–5 days', '2 to 4 days', '1 day'))).toEqual({
    unit: 'day',
    max: 5,
    ranges: [
      { low: 3, high: 5, unit: 'day' },
      { low: 2, high: 4, unit: 'day' },
      { low: 1, high: 1, unit: 'day' },
    ],
  })
  expect(readRanges(items('3-5 días', '2 días')).max).toBe(5)
  expect(readRanges(items('3-5 days', '1 week'))).toBeNull()
  expect(readRanges(items('3-5 days', 'depends on the team'))).toBeNull()
  expect(readRanges(items('3-5 days'))).toBeNull()
})

test('splits the total without losing text', () => {
  expect(splitTotal('3 to 5 weeks (approx. 20 days).')).toEqual({
    headline: '3 to 5 weeks',
    detail: 'approx. 20 days',
  })
  expect(splitTotal('Between 2 and 3 weeks')).toEqual({ headline: 'Between 2 and 3 weeks', detail: null })
})

test('the Markdown report keeps every piece of the analysis', () => {
  const markdown = toMarkdown({ report: SAMPLE_REPORT, requirements: SAMPLE_REQUIREMENTS })
  const texts = [
    ...SAMPLE_REPORT.tasks.flatMap((a) => [a.area, ...a.tasks]),
    ...SAMPLE_REPORT.estimation.breakdown.flatMap((b) => [b.item, b.effort]),
    ...SAMPLE_REPORT.estimation.assumptions,
    ...SAMPLE_REPORT.risks.flatMap((r) => [r.topic, r.detail]),
  ]
  for (const text of texts) expect(markdown).toContain(text)
})

test('validates the input', () => {
  expect(validateRequirements('  \n')).toMatch(/enter the business/i)
  expect(validateRequirements('123456789012')).toMatch(/at least one sentence/)
  expect(validateRequirements('a'.repeat(8001))).toMatch(/1 characters over/)
  expect(validateRequirements('Los usuarios deben registrar incidencias.')).toBeNull()
})
