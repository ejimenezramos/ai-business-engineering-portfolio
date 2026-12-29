# AI Requirements Analyzer

Turns business requirements written in natural language into a technical brief: concrete tasks, a rough effort estimate with its assumptions, and the risks, ambiguities and missing information to settle before development starts.

It is meant for the people who stand between business and engineering: software engineers, business analysts, technical consultants, solution architects, technical leads and product owners.

![Technical tasks grouped by area](docs/screenshots/tasks.png)

> **Status.** This branch holds the React + FastAPI version, which is under validation. The version currently online is the original one, built with Streamlit: https://ai-business-requirements-analysis.streamlit.app/

## What it does

- Analyzes requirements with Google Gemini, in the language they are written in.
- Groups technical tasks by area.
- Shows the effort estimate as ranges, always with its assumptions and marked as indicative. Bars are drawn only when Gemini gives every figure in the same unit.
- Separates risks, ambiguities and missing information.
- Copies or downloads the report as Markdown.
- Includes three fictional requirements to start from, and one recorded Gemini answer, labelled as an example.

| Effort estimate | Risks and ambiguities (dark theme) |
| --- | --- |
| ![Estimate with ranges and assumptions](docs/screenshots/estimate.png) | ![Risks in the dark theme](docs/screenshots/risks-dark.png) |

| Start | Mobile |
| --- | --- |
| ![Start screen](docs/screenshots/start.png) | ![Mobile view](docs/screenshots/mobile.png) |

The screenshots show a real Gemini answer, recorded from the original version.

## Architecture

```mermaid
flowchart LR
  UI["Presentation<br/>React"] -->|"POST /api/v1/analyses"| API["API layer<br/>FastAPI: validation, limits, errors"]
  API --> Domain["Business logic<br/>report model, fallback"]
  Domain --> AI["AI integration<br/>prompts, Gemini SDK"]
  AI --> Gemini["Google Gemini API"]
```

```
requirements_analysis_ai/
├── frontend/src/          Presentation layer (React)
│   ├── api/               REST client
│   ├── components/  hooks/  utils/  data/
├── backend/analyzer/
│   ├── api/               API layer: routes and usage limits
│   ├── domain/            Business logic: report model, service, Markdown parser
│   └── ai/                AI integration: prompts and Gemini client
├── Dockerfile             One image with the API and the compiled frontend
├── app.py, ai_service.py  Original Streamlit version, unchanged
└── docs/screenshots/
```

### Design decisions

| Decision | Reason |
| --- | --- |
| `google-genai` replaces `google-generativeai` | It is Google's current SDK; the previous one is no longer developed. The original Streamlit version still uses the old one. |
| Same model, `gemini-flash-latest` | Keeps the current behaviour. It is an alias that Google moves to new releases; set `GEMINI_MODEL` to pin a version. |
| JSON output with a schema | The interface no longer depends on reading free text. The schema follows what the Markdown prompt already returned, so nothing is lost. |
| Fallback to the original prompt | If the JSON is not valid, the service repeats the request with the original Markdown prompt and reads it with the original `split_analysis_sections`. Tests compare both with `ai_service.py`. |
| Risk categories come from Gemini | The original prompt already asked for risks, unclear points and missing information. Now each point says which one it is. When Gemini gives none, none is shown. |

## Stack

React 19, Vite, Tailwind CSS 4, FastAPI, Pydantic, Google Gen AI SDK, Vitest, pytest, Docker.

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
pytest          # in backend/
npm test        # in frontend/
```

`npm run build:preview` creates a single HTML page that shows the interface without a backend. It is only for design reviews and says so on screen.

## Configuration

Only the backend reads these variables. The Gemini key never reaches the browser.

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | none | Required to analyze |
| `GEMINI_MODEL` | `gemini-flash-latest` | Gemini model |
| `GEMINI_TIMEOUT_SECONDS` | `90` | Maximum wait for each Gemini call |
| `MAX_REQUIREMENTS_CHARS` | `8000` | Maximum input length. Change it in `frontend/src/utils/validate.js` too |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_SECONDS` | `5` / `600` | Analyses per visitor in each window |
| `DAILY_ANALYSIS_LIMIT` | `100` | Analyses per day for the whole app |
| `MAX_CONCURRENT_ANALYSES` | `4` | Analyses at the same time |
| `TRUSTED_IP_HEADER` | none | Header with the visitor's IP. Set it only behind a proxy that overwrites it |
| `ALLOWED_ORIGINS` | none | Only if the frontend is hosted on another domain |

## Deploy on Railway

One service is enough: FastAPI serves the compiled frontend, so there is no second host and no CORS.

1. Create a service from this GitHub repository and choose the branch.
2. In **Settings**, set **Root Directory** to `/requirements_analysis_ai`. Railway finds the `Dockerfile` there.
3. In **Variables**, add `GEMINI_API_KEY` and `TRUSTED_IP_HEADER=x-real-ip`.
4. Set the health check path to `/api/v1/health` and keep one replica.
5. Generate a domain in **Networking**.

The usage counters live in memory: they restart with the service. Set a quota or a budget alert in Google Cloud as the last safeguard. If the service sleeps when idle, the first visit takes longer.

With Docker on any other host:

```bash
docker build -t requirements-analyzer .
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key requirements-analyzer
```

## Accessibility

WCAG 2.2 AA is the target, not a certified result. Every state of the interface was checked with axe-core at four widths (1440, 820, 390 and 320 px) in both themes, along with keyboard order and focus. A review with real screen readers is still pending.

## Original Streamlit version

It stays available until the new one is validated. From the repository root, with `GEMINI_API_KEY` set:

```bash
pip install -r requirements.txt
streamlit run requirements_analysis_ai/app.py
```

## License

MIT
