import { expect, test } from '@playwright/test'

/** Each page: route, a sample it accepts and one it rejects (or a halting sample for computers). */
const PAGES: { route: string; accept: string; reject?: string }[] = [
  { route: 'lba', accept: 'aabbcc', reject: 'aabbc' },
]

for (const p of PAGES) {
  test.describe(p.route, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('./#/' + p.route)
    })

    test(`accepts ${p.accept}`, async ({ page }) => {
      await page.getByRole('button', { name: p.accept, exact: true }).click()
      await page.getByRole('button', { name: 'To end' }).click()
      await expect(page.getByRole('status')).toContainText('Accepted')
    })

    if (p.reject)
      test(`rejects ${p.reject}`, async ({ page }) => {
        await page.getByRole('button', { name: p.reject, exact: true }).click()
        await page.getByRole('button', { name: 'To end' }).click()
        await expect(page.getByRole('status')).toContainText('Rejected')
      })
  })
}
