import { CircleHelp, SearchX, TriangleAlert } from 'lucide-react'

export const RISK_KINDS = {
  risk: { label: 'Risk', icon: TriangleAlert, style: 'bg-risk-soft text-risk' },
  ambiguity: { label: 'Ambiguity', icon: CircleHelp, style: 'bg-ambiguity-soft text-ambiguity' },
  missing_information: { label: 'Missing information', icon: SearchX, style: 'bg-missing-soft text-missing' },
}
