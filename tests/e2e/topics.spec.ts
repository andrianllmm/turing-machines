import { expect, type Page, test } from '@playwright/test'

/** Run to the end; a machine whose first move already halts has nothing to run. */
async function toEnd(page: Page) {
  const end = page.getByRole('button', { name: 'To end' })
  if (await end.isEnabled()) await end.click()
}

/**
 * Each page: route, the example to open, a sample it accepts and one it rejects (or a halting
 * sample for computers).
 */
const PAGES: { route: string; doc: string; accept?: string; reject?: string }[] = [
  { route: 'lba', doc: 'lba-anbncn', accept: 'aabbcc', reject: 'aabbc' },
  { route: 'semi-infinite', doc: 'semi-shift-right', reject: '1011' },
  { route: 'storage', doc: 'storage-palindrome', accept: '10101', reject: '0100' },
  { route: 'subroutines', doc: 'sub-twos-complement', accept: '0110' },
  { route: 'multitrack', doc: 'mt-add', accept: '111 | 001' },
  { route: 'multitape', doc: 'tapes-add3', accept: '111+1=' },
  { route: 'multihead', doc: 'heads-palindrome', accept: '10101', reject: '0100' },
  { route: 'ntm', doc: 'ntm-twos-complement', accept: '0110' },
  { route: 'counter', doc: 'counter-inc', accept: '111' },
]

for (const p of PAGES) {
  test.describe(p.route, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`./#/${p.route}?doc=${p.doc}`)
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

test('counter program runs to HALT and agrees with its Turing machine', async ({ page }) => {
  await page.goto('./#/counter')
  await page.getByRole('button', { name: 'Multiply' }).click()
  await page.getByRole('button', { name: 'Run to HALT' }).click()
  const regs = page.getByLabel('Registers', { exact: true })
  await expect(regs).toContainText('r3 12')
  await expect(page.getByText(/halts after \d+ moves with r1 = 3, r2 = 0, r3 = 12/)).toBeVisible()
  await page.getByRole('button', { name: 'Open as a Turing machine' }).click()
  await toEnd(page)
  await expect(page.getByRole('status')).toContainText('Accepted')
})
