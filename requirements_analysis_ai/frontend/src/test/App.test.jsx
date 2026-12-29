import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { SAMPLE_REPORT } from '../data/sample.js'

const TEXT = 'Users must be able to submit incidents.'
const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
const failure = (status, code, retry = null) =>
  reply(status, { error: { code, message: `Message for ${code}`, retry_after_seconds: retry } })
const success = () => reply(200, { report: SAMPLE_REPORT, generated_at: '2026-12-29T10:00:00Z' })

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

test('shows the three result blocks and moves focus to them', async () => {
  fetch.mockResolvedValue(success())
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByRole('heading', { name: 'Analysis' })).toHaveFocus()
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ requirements: TEXT })
  expect(screen.getByText('Data Modeling')).toBeVisible()

  await user.click(screen.getByRole('tab', { name: /Technical tasks/ }))
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: /Effort estimate/ })).toHaveFocus()
  expect(screen.getByRole('heading', { name: 'Assumptions' })).toBeVisible()
  await user.keyboard('{End}')
  expect(screen.getByRole('heading', { name: 'Notification Requirements' })).toBeVisible()

  await user.click(screen.getByRole('radio', { name: 'Ambiguity' }))
  expect(screen.queryByRole('heading', { name: 'Notification Requirements' })).toBeNull()

  await user.type(field(), ' More.')
  expect(screen.getByText(/text has changed since this analysis/)).toBeVisible()
})

test('an error keeps the text and can be retried', async () => {
  fetch.mockResolvedValueOnce(failure(502, 'ai_unavailable')).mockResolvedValueOnce(success())
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  await waitFor(() =>
    expect(screen.getByRole('heading', { name: 'The analysis could not be completed' })).toHaveFocus(),
  )
  expect(field()).toHaveValue(TEXT)
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('heading', { name: 'Analysis' })).toBeVisible()
})

test('a usage limit blocks the retry until the wait is over', async () => {
  fetch.mockResolvedValue(failure(429, 'rate_limited', 90))
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  await screen.findByRole('heading', { name: 'Usage limit reached' })
  await user.click(await screen.findByRole('button', { name: /Try again in 2 min/ }))
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('a lost connection is explained', async () => {
  fetch.mockRejectedValue(new TypeError('Failed to fetch'))
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByRole('heading', { name: 'No connection with the server' })).toBeVisible()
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
  expect(screen.getByRole('button', { name: 'Analyzing requirements' })).toHaveAttribute('aria-disabled', 'true')
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('heading', { name: /From a business request/ })).toBeVisible()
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
      report: { tasks: [], estimation: { total: null, breakdown: [], assumptions: [], notes: [] }, risks: [] },
    }),
  )
  render(<App />)
  await user.type(field(), TEXT)
  await submit()
  expect(await screen.findByText('No tasks identified.')).toBeVisible()
  expect(screen.getByText('No estimation provided.')).toBeInTheDocument()
  expect(screen.getByText('No risks identified.')).toBeInTheDocument()
})

test('the recorded example is labelled and does not call the server', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'See a recorded example' }))
  expect(screen.getByRole('heading', { name: 'Example analysis' })).toBeVisible()
  expect(fetch).not.toHaveBeenCalled()
})
