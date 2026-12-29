// Recorded on 29 December 2026 from the live Streamlit version of this tool: the
// answer Gemini gave to these requirements, word for word. The Markdown format
// has no risk categories, so the `kind` values were added by hand.
export const SAMPLE_REQUIREMENTS =
  'The business needs an internal web application to submit incidents. Users must be able to track the status of their submissions. Managers need dashboards showing open incidents and resolution time.'

export const SAMPLE_REPORT = {
  "tasks": [
    {
      "area": "System Architecture & Setup",
      "tasks": [
        "Initialize frontend (e.g., React, Next.js) and backend (e.g., Node.js, Python, Go) application repositories and CI/CD pipelines.",
        "Set up relational database (e.g., PostgreSQL) with migrations tooling."
      ]
    },
    {
      "area": "Authentication & Role-Based Access Control (RBAC)",
      "tasks": [
        "Integrate internal enterprise authentication (e.g., SSO via SAML/OAuth/OIDC or LDAP).",
        "Define user roles and permission guards (`Employee/Submitter` vs. `Manager/Admin`)."
      ]
    },
    {
      "area": "Data Modeling",
      "tasks": [
        "Design schema for `Users`, `Incidents` (title, description, severity, status, timestamps), `IncidentStatusHistory` (for audit and resolution metrics), and optional `Attachments`."
      ]
    },
    {
      "area": "Incident Submission & Tracking (User-Facing)",
      "tasks": [
        "Build incident creation REST/GraphQL API with payload validation.",
        "Develop responsive submission form with form validation and feedback.",
        "Build \"My Incidents\" list view with pagination, search, and status badges.",
        "Create incident detail page showing timeline and status progression (e.g., Submitted, In Progress, Resolved, Closed)."
      ]
    },
    {
      "area": "Incident Management & Processing",
      "tasks": [
        "Implement endpoints for managers/agents to update incident status, reassign, and add resolution notes.",
        "Build internal view for managers to manage and triage incoming incidents."
      ]
    },
    {
      "area": "Dashboard & Analytics (Manager-Facing)",
      "tasks": [
        "Implement aggregated analytical queries (count of open incidents by severity/status, Mean Time to Resolve [MTTR]).",
        "Build manager dashboard UI with summary cards and charts (e.g., Chart.js, Recharts).",
        "Add date-range and department/category filtering for dashboard metrics."
      ]
    },
    {
      "area": "Testing & Deployment",
      "tasks": [
        "Write unit and integration tests for critical business logic (status transitions, metric calculations).",
        "Containerize the application (Docker) and deploy to the internal hosting infrastructure."
      ]
    }
  ],
  "estimation": {
    "total": "3 to 5 weeks (approx. 15–25 person-days for a standard full-stack engineer).",
    "breakdown": [
      {
        "item": "Setup, Auth & Data Modeling",
        "effort": "3–5 days"
      },
      {
        "item": "Submission & User Tracking UI/API",
        "effort": "4–6 days"
      },
      {
        "item": "Incident Management & State Transitions",
        "effort": "3–5 days"
      },
      {
        "item": "Manager Dashboard & Analytics",
        "effort": "3–5 days"
      },
      {
        "item": "Testing, QA, and Deployment",
        "effort": "2–4 days"
      }
    ],
    "assumptions": [
      "Existing corporate Identity Provider (IdP) is available with clear documentation for SSO integration.",
      "Standard UI component library (e.g., Tailwind UI, Ant Design, MUI) will be used rather than designing bespoke design system components.",
      "MVP scope excludes complex SLA escalation rules, multi-tier approval workflows, and third-party integrations (e.g., Slack/Jira sync)."
    ],
    "notes": []
  },
  "risks": [
    {
      "kind": "missing_information",
      "topic": "Identity & Access Management",
      "detail": "How are user roles mapped? Does an existing Active Directory or Okta group define who is a \"Manager,\" or does this need to be managed within the application?"
    },
    {
      "kind": "ambiguity",
      "topic": "Incident Lifecycle & SLA Logic",
      "detail": "What are the exact statuses and transitions in the incident lifecycle? How is \"resolution time\" calculated (calendar hours vs. business hours; time to first response vs. time to closure)?"
    },
    {
      "kind": "missing_information",
      "topic": "Notification Requirements",
      "detail": "Are email, Slack, or in-app notifications required when an incident changes status, or is manual checking sufficient for MVP?"
    },
    {
      "kind": "ambiguity",
      "topic": "Data Scope & Privacy",
      "detail": "Can any manager see all company incidents, or must data be restricted by department, location, or severity level?"
    },
    {
      "kind": "missing_information",
      "topic": "Attachments & Sensitive Data",
      "detail": "Are users expected to attach screenshots or log files? If so, storage infrastructure (S3/Blob storage), size limits, and security scanning need to be defined."
    },
    {
      "kind": "ambiguity",
      "topic": "Assignment & Resolution Ownership",
      "detail": "Do incidents need to be assigned to specific teams or resolvers, or is this strictly a reporting tool that interfaces with an external resolution process?"
    }
  ]
}
