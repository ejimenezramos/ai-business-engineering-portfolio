import { ClipboardCheck, Code, Rocket } from 'lucide-react'

/** The three phases of every stage, in order. `key` matches the backend's schedule. */
export const PHASES = [
  { key: 'development', label: 'Development', icon: Code, fill: 'bg-build text-on-build' },
  {
    key: 'uat',
    label: 'UAT',
    icon: ClipboardCheck,
    fill: 'bg-uat text-on-uat inset-ring inset-ring-uat-edge',
  },
  { key: 'production', label: 'Promotion to production', icon: Rocket, fill: 'bg-live text-on-live' },
]
