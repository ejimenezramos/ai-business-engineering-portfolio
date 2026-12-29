# AI Requirements Analyzer

Turns business requirements written in natural language into a technical brief: concrete tasks, a rough effort estimate with its assumptions, and the risks, ambiguities and missing information to settle before development starts.

It is meant for the people who stand between business and engineering: software engineers, business analysts, technical consultants, solution architects, technical leads and product owners.

![Technical tasks grouped by area](docs/screenshots/tasks.png)

**Live demo:** https://ai-requirements-analyzer-production.up.railway.app

## What it does

- Analyzes requirements with Google Gemini, in the language they are written in.
- Groups the technical tasks into stages, each task with its effort in working days.
- Draws a timeline for every stage: development and delivery to the test environment, user acceptance testing (UAT) and promotion to production.
- Shows the plan with the lowest and with the highest estimate, always with its assumptions and marked as indicative.
- Separates risks, ambiguities and missing information.
- Copies or downloads the report as Markdown.
- Includes three fictional requirements to start from and an example analysis, labelled as such.

| Start | Effort estimate |
| --- | --- |
| ![Start screen](docs/screenshots/start.png) | ![Effort by stage and assumptions](docs/screenshots/estimate.png) |

| Risks (dark theme) | Mobile |
| --- | --- |
| ![Risks in the dark theme](docs/screenshots/risks-dark.png) | ![Mobile view](docs/screenshots/mobile.png) |

The screenshots show the example analysis. Its tasks, assumptions and risks are a real Gemini answer; the days and the risk labels were added by hand.

## The modernization

The project started as a Streamlit page over a single Python file. The analysis was useful, but the interface and the architecture did not let it grow. What changed:

| | Before | Now |
| --- | --- | --- |
| Interface | One Streamlit page: a text box and three tabs of Markdown | React application with its own design, light and dark themes |
| Tasks | Bullet list | Stages with the effort of each task in working days |
| Estimate | Free text | Timeline up to test, UAT and production, plus effort by stage |
| Risks | Bullet list | Grouped as risks, ambiguities and missing information |
| Architecture | Interface and logic in one process | Presentation, API, business logic and AI integration, separated |
| Gemini SDK | `google-generativeai` | `google-genai` |
| Gemini answer | Markdown split by headings | JSON validated with a schema, with the original prompt as fallback |
| Errors | Python trace on screen | Clear messages, retry, and the text is never lost |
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
│   └── tests/
├── Dockerfile             One image with the API and the compiled frontend
├── app.py, ai_service.py  Original Streamlit version, unchanged
└── docs/screenshots/
```

### Design decisions

| Decision | Reason |
| --- | --- |
| `google-genai` replaces `google-generativeai` | It is Google's current SDK; the previous one is no longer developed. The original Streamlit version still uses the old one. |
| Same model, `gemini-flash-latest`, with backups | It is an alias that Google moves to new releases. The newest one is often overloaded, so the service tries `gemini-3.6-flash` and `gemini-3.5-flash-lite` when it does not answer, and leaves it for last during fifteen minutes. The report says which model was used. |
| Low thinking level | The default level made the user wait over a minute. |
| JSON output with a schema | The interface no longer depends on reading free text. The schema keeps what the Markdown prompt already returned and adds days per task, UAT and release. |
| Fallback to the original prompt | If the JSON is not valid, the service repeats the request with the original Markdown prompt and reads it with the original `split_analysis_sections`. Tests compare both with `ai_service.py`. |
| Dates are calculated, not generated | Language models are unreliable at arithmetic. Gemini gives efforts and the code places them on the calendar. |
| Risk categories come from Gemini | The original prompt already asked for risks, unclear points and missing information. Now each point says which one it is. When Gemini gives none, none is shown. |

## Stack

React 19, Vite, Tailwind CSS 4, FastAPI, Pydantic, Google Gen AI SDK, pytest, Vitest, Playwright, axe-core, Docker, GitHub Actions, Railway.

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

Only the backend reads these variables. The Gemini key never reaches the browser.

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | none | Required to analyze |
| `GEMINI_MODEL` | `gemini-flash-latest` | Main model |
| `GEMINI_BACKUP_MODELS` | `gemini-3.6-flash,gemini-3.5-flash-lite` | Models to try, in order, when the main one does not answer |
| `GEMINI_TIMEOUT_SECONDS` | `30` | Maximum wait for each model |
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
