import { CircleHelp, SearchX, TriangleAlert } from 'lucide-react'

export const RISK_KINDS = {
  risk: {
    label: 'Risk',
    title: 'Risks',
    hint: 'What could go wrong',
    icon: TriangleAlert,
    style: 'bg-risk-soft text-risk',
  },
  ambiguity: {
    label: 'Ambiguity',
    title: 'Ambiguities',
    hint: 'Stated, but open to interpretation',
    icon: CircleHelp,
    style: 'bg-ambiguity-soft text-ambiguity',
  },
  missing_information: {
    label: 'Missing information',
    title: 'Missing information',
    hint: 'What nobody has said yet',
    icon: SearchX,
    style: 'bg-missing-soft text-missing',
  },
}
