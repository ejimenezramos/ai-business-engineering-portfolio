import { dayNumber, formatDays } from './days.js'

const SHORT_DESCRIPTION_LIMIT = 160

const shorten = (text) =>
  text.length <= SHORT_DESCRIPTION_LIMIT ? text : `${text.slice(0, SHORT_DESCRIPTION_LIMIT - 1).trimEnd()}…`

/** Working days of the plan (highest estimate) on which a task is developed. */
function plannedDays(stage, stageIndex, taskIndex, plan) {
  const before = stage.tasks.slice(0, taskIndex).reduce((sum, t) => sum + t.effort.max, 0)
  const start = plan.highest[stageIndex].development.start + before
  const first = Math.floor(start) + 1
  const last = Math.max(first, dayNumber(start + stage.tasks[taskIndex].effort.max))
  return first === last ? `Working day ${first}` : `Working days ${first} to ${last}`
}

/**
 * The fields of a ServiceNow change request that the analysis can fill in. The
 * keys are the column names of the `change_request` table. What the analysis
 * does not know is left for the team instead of being made up.
 */
export function buildChangeRequest({ report, plan }, stageIndex, taskIndex) {
  const stage = report.stages[stageIndex]
  const task = stage.tasks[taskIndex]
  const plain = (text) => text.replaceAll('`', '').replaceAll('**', '')
  const topics = report.risks.map((r) => r.topic ?? r.detail)
  const production = plan?.highest[stageIndex].production

  const fields = {
    short_description: shorten(plain(task.description)),
    type: 'normal',
    description: [
      plain(task.description),
      stage.name && `Stage: ${stage.name}.`,
      task.effort &&
        `Estimated effort: ${formatDays(task.effort)} of development (indicative, AI-generated).`,
    ]
      .filter(Boolean)
      .join('\n'),
    implementation_plan:
      production &&
      `Development and delivery to test, then UAT (${formatDays(stage.uat)}) and promotion to production (${formatDays(stage.production)}).`,
    test_plan: stage.uat_focus && plain(stage.uat_focus),
    risk_impact_analysis: topics.length > 0 && `To clarify first: ${topics.map(plain).join('; ')}.`,
  }
  return {
    fields: Object.fromEntries(Object.entries(fields).filter(([, value]) => value)),
    planned: plan && plannedDays(stage, stageIndex, taskIndex, plan),
  }
}
