import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { SAMPLE_ANALYSIS } from '../src/data/sample.js'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const VIEWPORTS = { desktop: [1440, 900], tablet: [820, 1100], mobile: [390, 844], reflow: [320, 640] }

async function check(page) {
  // Entrance animations change the contrast while they run. Some are cancelled
  // when their element goes away, which is fine.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => a.effect.getTiming().iterations === 1)
        .map((a) => a.finished),
    ),
  )
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

for (const [name, [width, height]] of Object.entries(VIEWPORTS)) {
  for (const theme of ['light', 'dark']) {
    test(`every state is accessible: ${name}, ${theme}`, async ({ page }) => {
      let answer = { status: 503, json: { error: { code: 'ai_unavailable', message: 'Not available.' } } }
      await page.route('**/api/v1/analyses', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 700))
        await route.fulfill(answer)
      })
      await page.setViewportSize({ width, height })
      await page.addInitScript((t) => localStorage.setItem('requirements-analyzer-theme', t), theme)
      await page.goto('/')
      await check(page)

      const analyze = page.getByRole('button', { name: 'Analyze requirements' })
      await analyze.click()
      await expect(page.getByRole('alert')).toBeVisible()
      await check(page)

      await page.getByRole('button', { name: 'Jira' }).click()
      await check(page)
      await page.getByRole('button', { name: 'Continue with sample data' }).click()
      await check(page)
      await page.getByRole('button', { name: 'Use as requirements' }).click()
      await analyze.click()
      await expect(page.getByRole('heading', { name: 'Gemini is reading your requirements' })).toBeVisible()
      await expect(page.getByRole('heading', { name: /Everyone wants to talk to Gemini/ })).toBeFocused()
      await check(page)

      answer = { status: 200, json: { ...SAMPLE_ANALYSIS, generated_at: '2026-12-29T10:00:00Z' } }
      await page.getByRole('button', { name: 'Try again' }).click()
      await expect(page.getByRole('heading', { name: /Delivery plan/ })).toBeFocused()
      await check(page)
      await page
        .getByRole('button', { name: /^Create change request/ })
        .first()
        .click()
      await check(page)
      await page.getByRole('button', { name: 'Simulate creation' }).click()
      await check(page)
      await page.getByRole('button', { name: 'Back to the plan' }).click()
      for (const tab of [/Effort estimate/, /Risks and ambiguities/]) {
        await page.getByRole('tab', { name: tab }).click()
        await check(page)
      }
      await page.getByRole('button', { name: 'Edit requirements' }).click()
      await check(page)
    })
  }
}
