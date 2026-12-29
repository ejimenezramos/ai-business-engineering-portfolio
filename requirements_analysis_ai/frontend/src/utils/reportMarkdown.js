import { RISK_KINDS } from './riskKinds.js'

const list = (items) => items.map((item) => `- ${item}`).join('\n')

/** The report in the same Markdown structure as the original version of the tool. */
export function toMarkdown({ report, requirements }) {
  const { tasks, estimation, risks } = report
  const parts = [
    '# Requirements analysis',
    'Generated with AI. The effort figures are indicative and need review by the team.',
    `## Business requirements\n\n${requirements.replace(/^/gm, '> ')}`,
    '## Technical Tasks',
    ...tasks.map(({ area, tasks: items }) => (area ? `### ${area}\n\n` : '') + list(items)),
    '## Estimation',
    estimation.total && `**Total:** ${estimation.total}`,
    estimation.breakdown.length > 0 &&
      list(estimation.breakdown.map(({ item, effort }) => `${item}: ${effort}`)),
    estimation.assumptions.length > 0 && `### Assumptions\n\n${list(estimation.assumptions)}`,
    estimation.notes.length > 0 && `### Notes\n\n${list(estimation.notes)}`,
    '## Risks and Ambiguities',
    risks.length > 0 &&
      list(
        risks.map(({ kind, topic, detail }) =>
          [topic && `**${topic}:**`, detail, kind && `_(${RISK_KINDS[kind].label})_`]
            .filter(Boolean)
            .join(' '),
        ),
      ),
  ]
  return parts.filter(Boolean).join('\n\n') + '\n'
}
