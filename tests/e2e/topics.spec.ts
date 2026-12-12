import { expect, type Page, test } from '@playwright/test'

/** Run to the end; a machine whose first move already halts has nothing to run. */
async function toEnd(page: Page) {
  const end = page.getByRole('button', { name: 'To end' })
  if (await end.isEnabled()) await end.click()
}

/** Each page: route, a sample it accepts and one it rejects (or a halting sample for computers). */
const PAGES: { route: string; accept?: string; reject?: string }[] = [
  { route: 'lba', accept: 'aabbcc', reject: 'aabbc' },
  { route: 'semi-infinite', reject: '1011' },
  { route: 'storage', accept: '10101', reject: '0100' },
  { route: 'subroutines', accept: '0110' },
  { route: 'multitrack', accept: '111 | 001' },
  { route: 'multitape', accept: '111+1=' },
  { route: 'multihead', accept: '10101', reject: '0100' },
  { route: 'ntm', accept: '0110' },
]

for (const p of PAGES) {
  test.describe(p.route, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('./#/' + p.route)
    })

    if (p.accept)
      test(`accepts ${p.accept}`, async ({ page }) => {
        await page.getByRole('button', { name: p.accept!, exact: true }).click()
        await toEnd(page)
        await expect(page.getByRole('status')).toContainText('Accepted')
      })

    if (p.reject)
      test(`rejects ${p.reject}`, async ({ page }) => {
        await page.getByRole('button', { name: p.reject, exact: true }).click()
        await toEnd(page)
        await expect(page.getByRole('status')).toContainText('Rejected')
      })
  })
}
