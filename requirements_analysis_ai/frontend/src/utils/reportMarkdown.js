import { dayNumber, formatDays } from './days.js'
import { RISK_KINDS } from './riskKinds.js'

const list = (items) => items.map((item) => `- ${item}`).join('\n')
const cell = (text) => text.replaceAll('|', '\\|')

function planTable(stages, { lowest, highest }) {
  const day = (index, phase) => {
    const [a, b] = [dayNumber(lowest[index][phase].end), dayNumber(highest[index][phase].end)]
    return a === b ? `Day ${a}` : `Day ${a}–${b}`
  }
  return [
    '| Stage | Delivered to test | UAT finished | In production |',
    '| --- | --- | --- | --- |',
    ...stages.map(
      ({ name, uat }, i) =>
        `| ${cell(name ?? 'Tasks')} | ${day(i, 'development')} | ${uat.max === 0 ? 'Not needed' : day(i, 'uat')} | ${day(i, 'production')} |`,
    ),
  ].join('\n')
}

function stageSection({ name, tasks, uat, uat_focus, production }) {
  return [
    name && `### ${name}`,
    list(tasks.map((t) => t.description + (t.effort ? ` (${formatDays(t.effort)})` : ''))),
    uat && production && `UAT: ${formatDays(uat)}. Promotion to production: ${formatDays(production)}.`,
    uat_focus && `To check in UAT: ${uat_focus}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

/** The report under the same three headings as the original version of the tool. */
export function toMarkdown({ report, plan, requirements, sampleNote }) {
  const { stages, estimation, risks } = report
  const parts = [
    '# Requirements analysis',
    sampleNote && `Example. ${sampleNote}`,
    'Generated with AI. The effort figures are indicative and need review by the team.',
    `## Business requirements\n\n${requirements.replace(/^/gm, '> ')}`,
    '## Technical Tasks',
    ...stages.map(stageSection),
    '## Estimation',
    plan && `**Duration:** ${formatDays(plan.duration)}, working days with one developer`,
    plan && planTable(stages, plan),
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
