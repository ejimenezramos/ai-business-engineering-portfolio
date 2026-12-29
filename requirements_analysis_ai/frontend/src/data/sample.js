// Recorded from the deployed application on 29 December 2026: the answer Gemini
// gave to these requirements, unchanged.
export const SAMPLE_REQUIREMENTS =
  'The business needs an internal web application to submit incidents. Users must be able to track the status of their submissions. Managers need dashboards showing open incidents and resolution time.'

export const SAMPLE_NOTE =
  'This is a real Gemini answer to the “Incident management” requirements, recorded on 29 December 2026.'

export const SAMPLE_ANALYSIS = {
  "report": {
    "stages": [
      {
        "name": "Project Setup and Foundation",
        "tasks": [
          {
            "description": "Initialize the web application repository, select technology stack, and configure CI/CD pipeline",
            "effort": {
              "min": 2.0,
              "max": 4.0
            }
          },
          {
            "description": "Set up database schema for users, roles, and incident tracking",
            "effort": {
              "min": 2.0,
              "max": 3.0
            }
          },
          {
            "description": "Implement authentication and role-based access control for employees and managers",
            "effort": {
              "min": 3.0,
              "max": 5.0
            }
          }
        ],
        "uat": {
          "min": 1.0,
          "max": 2.0
        },
        "uat_focus": "Verify that authentication works correctly and users are assigned proper roles.",
        "production": {
          "min": 1.0,
          "max": 2.0
        }
      },
      {
        "name": "Incident Submission and Tracking",
        "tasks": [
          {
            "description": "Develop the incident submission form with necessary fields and validation",
            "effort": {
              "min": 3.0,
              "max": 5.0
            }
          },
          {
            "description": "Create the user dashboard to view submitted incidents and track their real-time status",
            "effort": {
              "min": 3.0,
              "max": 5.0
            }
          },
          {
            "description": "Write automated unit and integration tests for incident creation and tracking workflows",
            "effort": {
              "min": 2.0,
              "max": 4.0
            }
          }
        ],
        "uat": {
          "min": 2.0,
          "max": 4.0
        },
        "uat_focus": "Verify that users can successfully submit new incidents and accurately track their statuses.",
        "production": {
          "min": 1.0,
          "max": 2.0
        }
      },
      {
        "name": "Manager Dashboards and Reporting",
        "tasks": [
          {
            "description": "Build manager dashboard interface displaying open incidents and queue summaries",
            "effort": {
              "min": 3.0,
              "max": 5.0
            }
          },
          {
            "description": "Implement calculation and visualization of resolution times and performance metrics",
            "effort": {
              "min": 3.0,
              "max": 6.0
            }
          },
          {
            "description": "Add functionality for managers to update incident status and details",
            "effort": {
              "min": 2.0,
              "max": 4.0
            }
          }
        ],
        "uat": {
          "min": 2.0,
          "max": 4.0
        },
        "uat_focus": "Verify that managers can view open incidents, track resolution times, and update statuses correctly.",
        "production": {
          "min": 1.0,
          "max": 2.0
        }
      }
    ],
    "estimation": {
      "total": null,
      "breakdown": [],
      "assumptions": [
        "Standard internal authentication provider or basic username/password authentication will be used.",
        "No complex multi-tenant or multi-department hierarchical permissions are required initially.",
        "Deployment will target a standard cloud environment or internal server provided by the client.",
        "Design will rely on a standard UI component library without custom design systems."
      ],
      "notes": [
        "Estimates assume full-time availability of one experienced developer.",
        "Buffer has been included in the ranges to account for requirement clarifications."
      ]
    },
    "risks": [
      {
        "kind": "ambiguity",
        "topic": "Incident fields and categories",
        "detail": "It is unclear what specific fields, attachments, or categories are required in the incident submission form. Clarification is needed on whether file uploads are required."
      },
      {
        "kind": "missing_information",
        "topic": "Status workflow definition",
        "detail": "The exact lifecycle states of an incident (e.g., Open, In Progress, Resolved, Closed) are not defined. We need to clarify the allowed state transitions."
      },
      {
        "kind": "risk",
        "topic": "Notification system",
        "detail": "The requirements do not mention email or in-app notifications, which are typically expected for status updates. We need to confirm if notifications are out of scope."
      },
      {
        "kind": "ambiguity",
        "topic": "Resolution time definition",
        "detail": "It is not specified how resolution time should be calculated (e.g., business hours only vs. 24/7, pause times during pending states). We need the exact business formula."
      },
      {
        "kind": "missing_information",
        "topic": "User directory integration",
        "detail": "It is unknown if user data should be synchronized with an external directory like Active Directory or LDAP, or managed locally."
      }
    ]
  },
  "plan": {
    "development": {
      "min": 23.0,
      "max": 41.0
    },
    "uat": {
      "min": 5.0,
      "max": 10.0
    },
    "production": {
      "min": 3.0,
      "max": 6.0
    },
    "duration": {
      "min": 26.0,
      "max": 47.0
    },
    "lowest": [
      {
        "development": {
          "start": 0.0,
          "end": 7.0
        },
        "uat": {
          "start": 7.0,
          "end": 8.0
        },
        "production": {
          "start": 8.0,
          "end": 9.0
        }
      },
      {
        "development": {
          "start": 7.0,
          "end": 15.0
        },
        "uat": {
          "start": 15.0,
          "end": 17.0
        },
        "production": {
          "start": 17.0,
          "end": 18.0
        }
      },
      {
        "development": {
          "start": 15.0,
          "end": 23.0
        },
        "uat": {
          "start": 23.0,
          "end": 25.0
        },
        "production": {
          "start": 25.0,
          "end": 26.0
        }
      }
    ],
    "highest": [
      {
        "development": {
          "start": 0.0,
          "end": 12.0
        },
        "uat": {
          "start": 12.0,
          "end": 14.0
        },
        "production": {
          "start": 14.0,
          "end": 16.0
        }
      },
      {
        "development": {
          "start": 12.0,
          "end": 26.0
        },
        "uat": {
          "start": 26.0,
          "end": 30.0
        },
        "production": {
          "start": 30.0,
          "end": 32.0
        }
      },
      {
        "development": {
          "start": 26.0,
          "end": 41.0
        },
        "uat": {
          "start": 41.0,
          "end": 45.0
        },
        "production": {
          "start": 45.0,
          "end": 47.0
        }
      }
    ]
  },
  "model": "gemini-3.5-flash-lite"
}
