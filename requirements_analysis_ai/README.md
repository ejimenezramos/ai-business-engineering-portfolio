## 🔗 Live application: https://ai-requirements-analyzer-production.up.railway.app

# AI Requirements Analyzer

Turns business requirements written in natural language into a technical brief: concrete tasks, a rough effort estimate with its assumptions, and the risks, ambiguities and missing information to settle before development starts.

It is meant for the people who stand between business and engineering: software engineers, business analysts, technical consultants, solution architects, technical leads and product owners.

![Technical tasks grouped by area](docs/screenshots/tasks.png)

## What it does

- Analyzes requirements with Google Gemini.
- Accepts any language and always answers in English: other languages are [translated first](#any-language-in-english-out).
- Shows how requirements would come [from ServiceNow or Jira](#servicenow-and-jira-simulated), and how each task would become a ServiceNow change request. Both are simulations.
- Groups the technical tasks into stages, each task with its effort in working days.
- Draws a timeline for every stage: development and delivery to the test environment, user acceptance testing (UAT) and promotion to production.
- Shows the plan with the lowest and with the highest estimate, always with its assumptions and marked as indicative.
- Separates risks, ambiguities and missing information.
- Copies or downloads the report as Markdown.
- Explains every failure of the AI service in plain words, with a bit of humour, and never loses the text.
- Includes three fictional requirements to start from and an example analysis, labelled as such.

| Light theme | Dark theme |
| --- | --- |
| ![Start screen in the light theme](docs/screenshots/start.png) | ![Start screen in the dark theme](docs/screenshots/start-dark.png) |

| Import from ServiceNow or Jira (simulated) | Change request for a task (simulated) |
| --- | --- |
| ![Sign-in screen, disabled in this MVP](docs/screenshots/connect.png) | ![Simulated ServiceNow ticket](docs/screenshots/change-request.png) |

| Risks (dark theme) | When Gemini is overloaded |
| --- | --- |
| ![Risks in the dark theme](docs/screenshots/risks-dark.png) | ![Error message](docs/screenshots/error.png) |

The screenshots show the example analysis: a real Gemini answer, recorded from the deployed application.

## ServiceNow and Jira (simulated)

In a company, requirements already live in a change management tool. The interface shows how this project would fit there:

1. **Import.** The buttons beside the text field open a sign-in screen for ServiceNow or Jira. After signing in, you would choose a change request or an issue, and its description would become the requirements.
2. **Export.** Every technical task has a **Create change request** button. It fills in a ServiceNow ticket with what the analysis knows (description, effort, implementation plan, UAT as the test plan, points to clarify) and leaves the rest for the team.

**Neither is connected, and the interface says so on every screen.** The sign-in fields are disabled, because a real connection depends on the company that uses the tool: its ServiceNow instance or Jira site, its user accounts and an administrator who authorizes the app. The demo continues with fictional records, and "created" tickets only exist on the page, with numbers such as `DEMO-CHG-001`.

What is real is the mapping: [`changeRequest.js`](frontend/src/utils/changeRequest.js) builds the body for the ServiceNow Table API (`POST /api/now/table/change_request`), and the dialog can show it. Pending for a real integration:

| Step | ServiceNow | Jira |
| --- | --- | --- |
| Authorization | OAuth 2.0, registered by an administrator of the instance | OAuth 2.0 (3LO) app, approved for the site |
| Read requirements | Table API, `change_request` | REST API v3, search and issue |
| Create tickets | Table API, `change_request` | REST API v3, create issue |
| Backend | Session and token storage, and an adapter for each service | The same |

ServiceNow and Jira are trademarks of their owners. This project is not affiliated with them. The origin of the logos is in [`assets/brands`](frontend/src/assets/brands/README.md).

## Any language in, English out

```mermaid
flowchart LR
  T["Requirements"] --> L{"English?<br/>fast-langdetect"}
  L -->|yes| G["Gemini"]
  L -->|no| D["DeepL<br/>if there is a key"]
  D -->|no answer| M["MyMemory<br/>free, no key"]
  D --> G
  M --> G
  M -->|no answer| G
```

- The language is detected on the server, without sending the text anywhere.
- [MyMemory](https://mymemory.translated.net/doc/spec.php) works without an account: 5,000 characters a day, or 50,000 with a contact email in `MYMEMORY_EMAIL`. With `DEEPL_API_KEY`, [DeepL](https://www.deepl.com/pro-api) goes first.
- If no service answers, Gemini reads the original text, with the instruction to answer in English.
- The answer is checked too: a report that is not in English is discarded and requested again.
- The results say which service translated the text and show the translation.

## When something fails

| Situation | What the user reads | What the service does |
| --- | --- | --- |
| Gemini overloaded | Everyone wants to talk to Gemini right now | Tries five models, up to three times, before giving up |
| Too many requests per minute | Slow down, Gemini is taking notes | Shows how long to wait, as announced by Google |
| Daily quota used up | We drank all of today's Gemini | Rests that model for an hour and tries the others |
| No answer in time | Gemini is still thinking. Very deeply. | Moves to the next model after 30 seconds |
| Text blocked by the safety filters | Gemini would rather not discuss this | Suggests rephrasing |
| Answer too long | That is a whole program, not a project | Suggests splitting the text |
| Unusable answer | Gemini went off script | Repeats with the original prompt first |
| Missing or wrong key | Somebody forgot the key | Says that only the owner can fix it |
| Limits of the demo | You are on a roll, That was a busy day | Counts down until the next attempt |
| No connection | We lost the connection | Keeps the text to try again |

The texts are in [`errorCopy.js`](frontend/src/utils/errorCopy.js), and a test checks that every error of the backend has one. The example analysis is always one click away.

## The modernization

The project started as a Streamlit page over a single Python file. The analysis was useful, but the interface and the architecture did not let it grow. What changed:

| | Before | Now |
| --- | --- | --- |
| Interface | One Streamlit page: a text box and three tabs of Markdown | React application with its own design and mascot, and two clearly different themes |
| Tasks | Bullet list | Stages with the effort of each task in working days |
| Estimate | Free text | Timeline up to test, UAT and production, plus effort by stage |
| Risks | Bullet list | Grouped as risks, ambiguities and missing information |
| Architecture | Interface and logic in one process | Presentation, API, business logic and AI integration, separated |
| Gemini SDK | `google-generativeai` | `google-genai` |
| Gemini answer | Markdown split by headings | JSON validated with a schema, with the original prompt as fallback |
| Language | The one Gemini chose | Any language in, English out |
| Integrations | None | ServiceNow and Jira, simulated |
| Errors | Python trace on screen | A message for each cause, retry, and the text is never lost |
| Abuse protection | None | Limits per visitor, per day and of simultaneous analyses |
| Quality | No tests | Backend, frontend, browser and accessibility tests |
| Delivery | Manual | CI on every push, and automatic deployment when it passes |

What did not change: the input in natural language, the three deliverables (tasks, estimate, risks), the Gemini model and the original prompt, still used as the fallback.

## How the timeline is calculated

Gemini estimates the effort of each task, of the UAT and of the release. The calendar is plain arithmetic in [`delivery_plan.py`](backend/analyzer/domain/delivery_plan.py), so the same efforts always give the same plan:

1. One developer builds the stages one after another.
2. A stage reaches the test environment when its development ends.
3. Its UAT starts then, or when the UAT of the previous stage ends.
4. Its promotion to production follows, after the previous one.

If any figure is missing there is no timeline: the application says so instead of filling the gap.

## Architecture

```mermaid
flowchart LR
  UI["Presentation<br/>React"] -->|"POST /api/v1/analyses"| API["API layer<br/>FastAPI: validation, limits, errors"]
  API --> Domain["Business logic<br/>report model, delivery plan, fallback"]
  Domain --> TR["Translation<br/>language detection, providers"]
  TR --> MT["DeepL / MyMemory"]
  Domain --> AI["AI integration<br/>prompts, schema, Gemini SDK"]
  AI --> Gemini["Google Gemini API"]
```

```
requirements_analysis_ai/
├── frontend/
│   ├── src/               Presentation layer: api, components, hooks, utils, data
│   └── e2e/               Browser and accessibility tests
├── backend/
│   ├── analyzer/api/      API layer: routes and usage limits
│   ├── analyzer/domain/   Business logic: report model, delivery plan, service
│   ├── analyzer/ai/       AI integration: prompts, schema and Gemini client
│   ├── analyzer/translation/  Language detection and translation providers
│   └── tests/
├── Dockerfile             One image with the API and the compiled frontend
├── app.py, ai_service.py  Original Streamlit version, unchanged
└── docs/screenshots/
```

### Design decisions

| Decision | Reason |
| --- | --- |
| `google-genai` replaces `google-generativeai` | It is Google's current SDK; the previous one is no longer developed. The original Streamlit version still uses the old one. |
| Same model, `gemini-flash-latest`, with backups | It is an alias that Google moves to new releases. The newest one is often overloaded, above all in the free tier, so the service tries four other Gemini models when it does not answer, and leaves it for last during fifteen minutes. The report says which model was used. |
| Low thinking level | The default level made the user wait over a minute. |
| JSON output with a schema | The interface no longer depends on reading free text. The schema keeps what the Markdown prompt already returned and adds days per task, UAT and release. |
| Fallback to the original prompt | If the JSON is not valid, the service repeats the request with the original Markdown prompt and reads it with the original `split_analysis_sections`. Tests compare both with `ai_service.py`. |
| Dates are calculated, not generated | Language models are unreliable at arithmetic. Gemini gives efforts and the code places them on the calendar. |
| Risk categories come from Gemini | The original prompt already asked for risks, unclear points and missing information. Now each point says which one it is. When Gemini gives none, none is shown. |

## Stack

React 19, Vite, Tailwind CSS 4, FastAPI, Pydantic, Google Gen AI SDK, HTTPX, fast-langdetect, MyMemory and DeepL APIs, Ruff, pytest, Oxlint, Vitest, Testing Library, Playwright, axe-core, Docker, GitHub Actions, Railway.

## Run it locally

You need Python 3.11+, Node.js 22+ and a [Gemini API key](https://aistudio.google.com/apikey).

**Backend**, from `requirements_analysis_ai/backend`:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
cp .env.example .env             # then write your key in .env
uvicorn analyzer.main:app --reload --env-file .env
```

**Frontend**, in another terminal, from `requirements_analysis_ai/frontend`:

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API documentation is at http://localhost:8000/api/docs.

**Tests**

```bash
pytest             # in backend/
npm test           # in frontend/
npm run test:e2e   # in frontend/; first time: npx playwright install chromium
```

`npm run build:preview` creates a single HTML page that shows the interface without a backend. It is only for design reviews and says so on screen.

## Configuration

Only the backend reads these variables. No key ever reaches the browser.

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | none | Required to analyze |
| `GEMINI_MODEL` | `gemini-flash-latest` | Main model |
| `GEMINI_BACKUP_MODELS` | `gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.5-flash` | Models to try, in order, when the main one does not answer |
| `GEMINI_TIMEOUT_SECONDS` | `30` | Maximum wait for each model |
| `DEEPL_API_KEY` | none | Optional. Translates with DeepL first |
| `MYMEMORY_EMAIL` | none | Optional. Raises the daily limit of MyMemory to 50,000 characters |
| `MAX_REQUIREMENTS_CHARS` | `8000` | Maximum input length. Change it in `frontend/src/utils/validate.js` too |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_SECONDS` | `5` / `600` | Analyses per visitor in each window |
| `DAILY_ANALYSIS_LIMIT` | `100` | Analyses per day for the whole app |
| `MAX_CONCURRENT_ANALYSES` | `4` | Analyses at the same time |
| `TRUSTED_IP_HEADER` | none | Header with the visitor's IP. Set it only behind a proxy that overwrites it |
| `ALLOWED_ORIGINS` | none | Only if the frontend is hosted on another domain |

## CI/CD

```mermaid
flowchart LR
  Push["Push to the branch"] --> B["Backend<br/>Ruff, pytest"]
  Push --> F["Frontend<br/>Oxlint, Vitest, build"]
  F --> E["Browser<br/>Playwright, axe-core"]
  B --> D["Docker image<br/>build and start"]
  F --> D
  E --> R["Railway<br/>build, health check, release"]
  D --> R
```

- **CI:** [`requirements-analyzer.yml`](../.github/workflows/requirements-analyzer.yml) checks the backend and the frontend in separate jobs, then the application in a browser and the final Docker image. It also runs on pull requests.
- **CD:** Railway follows the branch `feature/requirements-analyzer-react-redesign`. With **Wait for CI** on, it deploys a commit only when every job has passed, and the new version replaces the old one only after answering the health check.

The tests never call Gemini, so CI needs no secrets.

## Deployment on Railway

One service is enough: FastAPI serves the compiled frontend, so there is no second host and no CORS. The service is set up like this:

| Setting | Value |
| --- | --- |
| Root Directory | `/requirements_analysis_ai` (Railway finds the `Dockerfile` there) |
| Branch | `feature/requirements-analyzer-react-redesign`, with Wait for CI |
| Health check | `/api/v1/health` |
| Public port | `8080` |
| Variables | `GEMINI_API_KEY`, `TRUSTED_IP_HEADER=x-real-ip` |
| Replicas | 1 |

After merging into `main`, change the branch in **Settings → Source**.

The usage counters live in memory: they restart with the service. Set a quota or a budget alert in Google Cloud as the last safeguard. If the service sleeps when idle, the first visit takes longer.

With Docker on any other host:

```bash
docker build -t requirements-analyzer .
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key requirements-analyzer
```

## Accessibility

WCAG 2.2 AA is the target, not a certified result. CI checks every state of the interface with axe-core at four widths (1440, 820, 390 and 320 px) in both themes. The tests also cover focus and keyboard use of the tabs. A review with real screen readers is still pending.

## Original Streamlit version

It stays [online](https://ai-business-requirements-analysis.streamlit.app/) until the new one is validated. From the repository root, with `GEMINI_API_KEY` set:

```bash
pip install -r requirements.txt
streamlit run requirements_analysis_ai/app.py
```

## License

MIT
