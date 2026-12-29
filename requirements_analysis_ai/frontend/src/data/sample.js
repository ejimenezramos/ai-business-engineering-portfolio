// Tasks, assumptions and risks: the answer Gemini gave to these requirements on
// 29 December 2026, word for word, from the original Streamlit version. That
// version gave no days per task, UAT or release, and no risk categories: those
// were added by hand. The days per task add up to the 15-25 days Gemini gave.
export const SAMPLE_REQUIREMENTS =
  'The business needs an internal web application to submit incidents. Users must be able to track the status of their submissions. Managers need dashboards showing open incidents and resolution time.'

export const SAMPLE_NOTE =
  'The tasks, assumptions and risks are a real Gemini answer, recorded on 29 December 2026. The days and the risk labels were added by hand.'

export const SAMPLE_ANALYSIS = {
  "report": {
    "stages": [
      {
        "name": "System Architecture & Setup",
        "tasks": [
          {
            "description": "Initialize frontend (e.g., React, Next.js) and backend (e.g., Node.js, Python, Go) application repositories and CI/CD pipelines.",
            "effort": {
              "min": 0.5,
              "max": 1.0
            }
          },
          {
            "description": "Set up relational database (e.g., PostgreSQL) with migrations tooling.",
            "effort": {
              "min": 0.5,
              "max": 0.5
            }
          }
        ],
        "uat": {
          "min": 0.0,
          "max": 0.0
        },
        "uat_focus": "Nothing to accept yet: the team checks that the pipeline works.",
        "production": {
          "min": 0.5,
          "max": 0.5
        }
      },
      {
        "name": "Authentication & Role-Based Access Control (RBAC)",
        "tasks": [
          {
            "description": "Integrate internal enterprise authentication (e.g., SSO via SAML/OAuth/OIDC or LDAP).",
            "effort": {
              "min": 1.0,
              "max": 1.5
            }
          },
          {
            "description": "Define user roles and permission guards (`Employee/Submitter` vs. `Manager/Admin`).",
            "effort": {
              "min": 0.5,
              "max": 1.0
            }
          }
        ],
        "uat": {
          "min": 0.5,
          "max": 1.0
        },
        "uat_focus": "Each role signs in and sees only what it should.",
        "production": {
          "min": 0.5,
          "max": 0.5
        }
      },
      {
        "name": "Data Modeling",
        "tasks": [
          {
            "description": "Design schema for `Users`, `Incidents` (title, description, severity, status, timestamps), `IncidentStatusHistory` (for audit and resolution metrics), and optional `Attachments`.",
            "effort": {
              "min": 0.5,
              "max": 1.0
            }
          }
        ],
        "uat": {
          "min": 0.0,
          "max": 0.0
        },
        "uat_focus": "Nothing to accept yet: the team checks the migrations.",
        "production": {
          "min": 0.5,
          "max": 0.5
        }
      },
      {
        "name": "Incident Submission & Tracking (User-Facing)",
        "tasks": [
          {
            "description": "Build incident creation REST/GraphQL API with payload validation.",
            "effort": {
              "min": 1.0,
              "max": 1.5
            }
          },
          {
            "description": "Develop responsive submission form with form validation and feedback.",
            "effort": {
              "min": 1.0,
              "max": 1.5
            }
          },
          {
            "description": "Build \"My Incidents\" list view with pagination, search, and status badges.",
            "effort": {
              "min": 1.0,
              "max": 1.5
            }
          },
          {
            "description": "Create incident detail page showing timeline and status progression (e.g., Submitted, In Progress, Resolved, Closed).",
            "effort": {
              "min": 1.0,
              "max": 1.5
            }
          }
        ],
        "uat": {
          "min": 2.0,
          "max": 3.0
        },
        "uat_focus": "Employees submit an incident and follow it until it is closed.",
        "production": {
          "min": 0.5,
          "max": 1.0
        }
      },
      {
        "name": "Incident Management & Processing",
        "tasks": [
          {
            "description": "Implement endpoints for managers/agents to update incident status, reassign, and add resolution notes.",
            "effort": {
              "min": 1.5,
              "max": 2.5
            }
          },
          {
            "description": "Build internal view for managers to manage and triage incoming incidents.",
            "effort": {
              "min": 1.5,
              "max": 2.5
            }
          }
        ],
        "uat": {
          "min": 1.0,
          "max": 2.0
        },
        "uat_focus": "Managers update, reassign and resolve real cases.",
        "production": {
          "min": 0.5,
          "max": 1.0
        }
      },
      {
        "name": "Dashboard & Analytics (Manager-Facing)",
        "tasks": [
          {
            "description": "Implement aggregated analytical queries (count of open incidents by severity/status, Mean Time to Resolve [MTTR]).",
            "effort": {
              "min": 1.0,
              "max": 1.5
            }
          },
          {
            "description": "Build manager dashboard UI with summary cards and charts (e.g., Chart.js, Recharts).",
            "effort": {
              "min": 1.5,
              "max": 2.5
            }
          },
          {
            "description": "Add date-range and department/category filtering for dashboard metrics.",
            "effort": {
              "min": 0.5,
              "max": 1.0
            }
          }
        ],
        "uat": {
          "min": 1.5,
          "max": 2.5
        },
        "uat_focus": "Managers compare the figures with a set of known incidents.",
        "production": {
          "min": 0.5,
          "max": 1.0
        }
      },
      {
        "name": "Testing & Deployment",
        "tasks": [
          {
            "description": "Write unit and integration tests for critical business logic (status transitions, metric calculations).",
            "effort": {
              "min": 1.0,
              "max": 2.0
            }
          },
          {
            "description": "Containerize the application (Docker) and deploy to the internal hosting infrastructure.",
            "effort": {
              "min": 1.0,
              "max": 2.0
            }
          }
        ],
        "uat": {
          "min": 1.0,
          "max": 2.0
        },
        "uat_focus": "Users run the complete process one last time.",
        "production": {
          "min": 0.5,
          "max": 1.0
        }
      }
    ],
    "estimation": {
      "total": null,
      "breakdown": [],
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
  },
  "plan": {
    "development": {
      "min": 15.0,
      "max": 25.0
    },
    "uat": {
      "min": 6.0,
      "max": 10.5
    },
    "production": {
      "min": 3.5,
      "max": 5.5
    },
    "duration": {
      "min": 16.5,
      "max": 28.0
    },
    "lowest": [
      {
        "development": {
          "start": 0.0,
          "end": 1.0
        },
        "uat": {
          "start": 1.0,
          "end": 1.0
        },
        "production": {
          "start": 1.0,
          "end": 1.5
        }
      },
      {
        "development": {
          "start": 1.0,
          "end": 2.5
        },
        "uat": {
          "start": 2.5,
          "end": 3.0
        },
        "production": {
          "start": 3.0,
          "end": 3.5
        }
      },
      {
        "development": {
          "start": 2.5,
          "end": 3.0
        },
        "uat": {
          "start": 3.0,
          "end": 3.0
        },
        "production": {
          "start": 3.5,
          "end": 4.0
        }
      },
      {
        "development": {
          "start": 3.0,
          "end": 7.0
        },
        "uat": {
          "start": 7.0,
          "end": 9.0
        },
        "production": {
          "start": 9.0,
          "end": 9.5
        }
      },
      {
        "development": {
          "start": 7.0,
          "end": 10.0
        },
        "uat": {
          "start": 10.0,
          "end": 11.0
        },
        "production": {
          "start": 11.0,
          "end": 11.5
        }
      },
      {
        "development": {
          "start": 10.0,
          "end": 13.0
        },
        "uat": {
          "start": 13.0,
          "end": 14.5
        },
        "production": {
          "start": 14.5,
          "end": 15.0
        }
      },
      {
        "development": {
          "start": 13.0,
          "end": 15.0
        },
        "uat": {
          "start": 15.0,
          "end": 16.0
        },
        "production": {
          "start": 16.0,
          "end": 16.5
        }
      }
    ],
    "highest": [
      {
        "development": {
          "start": 0.0,
          "end": 1.5
        },
        "uat": {
          "start": 1.5,
          "end": 1.5
        },
        "production": {
          "start": 1.5,
          "end": 2.0
        }
      },
      {
        "development": {
          "start": 1.5,
          "end": 4.0
        },
        "uat": {
          "start": 4.0,
          "end": 5.0
        },
        "production": {
          "start": 5.0,
          "end": 5.5
        }
      },
      {
        "development": {
          "start": 4.0,
          "end": 5.0
        },
        "uat": {
          "start": 5.0,
          "end": 5.0
        },
        "production": {
          "start": 5.5,
          "end": 6.0
        }
      },
      {
        "development": {
          "start": 5.0,
          "end": 11.0
        },
        "uat": {
          "start": 11.0,
          "end": 14.0
        },
        "production": {
          "start": 14.0,
          "end": 15.0
        }
      },
      {
        "development": {
          "start": 11.0,
          "end": 16.0
        },
        "uat": {
          "start": 16.0,
          "end": 18.0
        },
        "production": {
          "start": 18.0,
          "end": 19.0
        }
      },
      {
        "development": {
          "start": 16.0,
          "end": 21.0
        },
        "uat": {
          "start": 21.0,
          "end": 23.5
        },
        "production": {
          "start": 23.5,
          "end": 24.5
        }
      },
      {
        "development": {
          "start": 21.0,
          "end": 25.0
        },
        "uat": {
          "start": 25.0,
          "end": 27.0
        },
        "production": {
          "start": 27.0,
          "end": 28.0
        }
      }
    ]
  }
}
