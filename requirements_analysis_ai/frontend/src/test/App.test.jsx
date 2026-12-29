import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { SAMPLE_ANALYSIS } from '../data/sample.js'

const TEXT = 'Users must be able to submit incidents.'
const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
const failure = (status, code, retry = null) =>
  reply(status, { error: { code, message: `Message for ${code}`, retry_after_seconds: retry } })
const success = () => reply(200, { ...SAMPLE_ANALYSIS, generated_at: '2026-12-29T10:00:00Z' })

let user
beforeEach(() => {
  user = userEvent.setup()
  global.fetch = vi.fn()
})
afterEach(cleanup)

const field = () => screen.getByLabelText('Business requirements')
const submit = () => user.click(screen.getByRole('button', { name: 'Analyze requirements' }))

test('empty input shows an error and calls nothing', async () => {
  render(<App />)
  await submit()
  expect(screen.getByRole('alert')).toHaveTextContent('Enter the business requirements')
  expect(field()).toHaveFocus()
  expect(field()).toBeInvalid()
  expect(fetch).not.toHaveBeenCalled()
})

test('shows the plan and the three result blocks', async () => {
  fetch.mockResolvedValue(success())
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByRole('heading', { name: /Delivery plan: 26–47/ })).toHaveFocus()
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ requirements: TEXT })
  expect(
    screen.getByRole('button', {
      name: /Incident Submission.*in the test environment on day 26.*in production on day 32/,
    }),
  ).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Incident Submission and Tracking' })).toBeVisible()
  expect(screen.getByText('Accepted: day 17–30')).toBeVisible()

  await user.click(screen.getByRole('radio', { name: 'Lowest estimate' }))
  expect(
    screen.getByRole('button', { name: /Incident Submission.*test environment on day 15/ }),
  ).toBeVisible()

  await user.click(screen.getByRole('tab', { name: /Technical tasks/ }))
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: /Effort estimate/ })).toHaveFocus()
  expect(screen.getByRole('heading', { name: 'What the estimate assumes' })).toBeVisible()
  await user.keyboard('{End}')
  expect(screen.getByRole('heading', { name: 'Notification system' })).toBeVisible()
})

test('a stage of the timeline opens its detail', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'See an example analysis' }))
  await user.click(screen.getByRole('tab', { name: /Risks/ }))
  await user.click(screen.getByRole('button', { name: /^Incident Submission/ }))
  await waitFor(() =>
    expect(screen.getByRole('heading', { name: 'Incident Submission and Tracking' })).toHaveFocus(),
  )
})

test('the requirements can be edited without losing the analysis', async () => {
  fetch.mockResolvedValue(success())
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  await user.click(await screen.findByRole('button', { name: 'Edit requirements' }))
  expect(field()).toHaveFocus()
  expect(field()).toHaveValue(TEXT)
  await user.click(screen.getByRole('button', { name: 'Back to the last analysis' }))
  expect(screen.getByRole('heading', { name: /Delivery plan/ })).toBeVisible()
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('without figures it shows the tasks and explains why there is no timeline', async () => {
  fetch.mockResolvedValue(
    reply(200, {
      report: {
        stages: [{ name: null, tasks: [{ description: 'Build it', effort: null }] }],
        estimation: { total: 'About 2 weeks', breakdown: [], assumptions: [], notes: [] },
        risks: [{ kind: null, topic: null, detail: 'No deadline' }],
      },
      plan: null,
    }),
  )
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByRole('heading', { name: /About 2 weeks/ })).toBeVisible()
  expect(screen.getByText(/there is no timeline/)).toBeVisible()
  expect(screen.getByText('Build it')).toBeVisible()
  expect(screen.getByText('No deadline')).toBeInTheDocument()
})

test('an error keeps the text and can be retried', async () => {
  fetch.mockResolvedValueOnce(failure(503, 'ai_unavailable')).mockResolvedValueOnce(success())
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  await waitFor(() =>
    expect(screen.getByRole('heading', { name: /Everyone wants to talk to Gemini/ })).toHaveFocus(),
  )
  expect(field()).toHaveValue(TEXT)
  expect(screen.getByRole('button', { name: 'See an example analysis' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('heading', { name: /Delivery plan/ })).toBeVisible()
})

test('a usage limit blocks the retry until the wait is over', async () => {
  fetch.mockResolvedValue(failure(429, 'rate_limited', 90))
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  await screen.findByRole('heading', { name: 'You are on a roll' })
  await user.click(await screen.findByRole('button', { name: /Try again in 2 min/ }))
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('a lost connection is explained', async () => {
  fetch.mockRejectedValue(new TypeError('Failed to fetch'))
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByRole('heading', { name: 'We lost the connection' })).toBeVisible()
})

test('loading can be cancelled', async () => {
  fetch.mockImplementation(
    (_, { signal }) =>
      new Promise((_, reject) =>
        signal.addEventListener('abort', () => reject(new DOMException('x', 'AbortError'))),
      ),
  )
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(screen.getByRole('button', { name: 'Analyzing requirements' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('heading', { name: /Business request in/ })).toBeVisible()
  expect(field()).toHaveValue(TEXT)
})

test('clearing can be undone', async () => {
  render(<App />)
  await user.type(field(), TEXT)
  await user.click(screen.getByRole('button', { name: 'Clear' }))
  expect(field()).toHaveValue('')
  await user.click(screen.getByRole('button', { name: 'Undo' }))
  expect(field()).toHaveValue(TEXT)
})

test('empty sections say so, as in the original version', async () => {
  fetch.mockResolvedValue(
    reply(200, {
      plan: null,
      report: {
        stages: [],
        estimation: { total: null, breakdown: [], assumptions: [], notes: [] },
        risks: [],
      },
    }),
  )
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByText('No tasks identified.')).toBeVisible()
  expect(screen.getByText('No estimation provided.')).toBeInTheDocument()
  expect(screen.getByText('No risks identified.')).toBeInTheDocument()
})

test('the example is labelled and does not call the server', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'See an example analysis' }))
  expect(screen.getByText('Example.')).toBeVisible()
  expect(fetch).not.toHaveBeenCalled()
})

test('imports a sample record through the disabled sign-in', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'ServiceNow' }))
  expect(screen.getByRole('heading', { name: 'Sign-in is disabled in this MVP' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Sign in with ServiceNow' })).toBeDisabled()
  for (const input of screen.getAllByRole('textbox', { name: /address|name|Password/ })) {
    expect(input).toBeDisabled()
  }
  await user.click(screen.getByRole('button', { name: 'Continue with sample data' }))
  await user.click(screen.getByRole('radio', { name: /CHG0042016/ }))
  await user.click(screen.getByRole('button', { name: 'Use as requirements' }))
  expect(field().value).toMatch(/^Alerts when a cold room/)
  expect(screen.getByText('Loaded from CHG0042016, a sample record.')).toBeVisible()
  expect(fetch).not.toHaveBeenCalled()
})

test('a task becomes a simulated change request', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'See an example analysis' }))
  await user.click(screen.getByRole('button', { name: /Create change request: Develop the incident/ }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByText(/This MVP is not connected to ServiceNow/)).toBeVisible()
  expect(dialog.getByText('Working days 13 to 17 of the plan (highest estimate)')).toBeVisible()
  await user.click(dialog.getByRole('button', { name: 'See the API request' }))
  expect(dialog.getByText(/POST \/api\/now\/table\/change_request/)).toBeVisible()
  await user.click(dialog.getByRole('button', { name: 'Simulate creation' }))
  expect(dialog.getByText('DEMO-CHG-001 created, in the simulation')).toBeVisible()
  await user.click(dialog.getByRole('button', { name: 'Back to the plan' }))
  expect(screen.getByRole('button', { name: /View change request: Develop the incident/ })).toHaveTextContent(
    'DEMO-CHG-001',
  )
  expect(fetch).not.toHaveBeenCalled()
})

test('says when the requirements were translated', async () => {
  fetch.mockResolvedValue(
    reply(200, {
      ...SAMPLE_ANALYSIS,
      translation: { language: 'Spanish', provider: 'MyMemory', text: 'Users must log incidents.' },
    }),
  )
  render(<App />)
  await user.type(field(), 'Los usuarios deben registrar incidencias.')
  await submit()
  expect(await screen.findByText('Translated from Spanish with MyMemory before the analysis')).toBeVisible()
})

test('the title goes back to the requirements and keeps everything', async () => {
  fetch.mockResolvedValue(success())
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  await screen.findByRole('heading', { name: /Delivery plan/ })
  const home = () => user.click(screen.getByRole('link', { name: 'AI Requirements Analyzer' }))
  await home()
  expect(field()).toHaveFocus()
  expect(field()).toHaveValue(TEXT)
  expect(screen.getByRole('button', { name: 'Back to the last analysis' })).toBeVisible()
  await user.tab()
  await home()
  expect(field()).toHaveFocus()
})

test('starts in the light theme and remembers the choice', async () => {
  localStorage.clear()
  const first = render(<App />)
  expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  await user.click(screen.getByRole('button', { name: 'Dark theme' }))
  first.unmount()
  render(<App />)
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  localStorage.clear()
})
