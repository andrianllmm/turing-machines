import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('./#/tm?doc=tm-anbncn')
})

test('overview links to the Turing machine page', async ({ page }) => {
  await page.goto('./')
  await page
    .getByRole('link', { name: /Turing machine/ })
    .first()
    .click()
  await expect(page.getByRole('img', { name: /State diagram/ })).toBeVisible()
})

test('accepts a string in the language', async ({ page }) => {
  await page.getByRole('button', { name: 'aabbcc', exact: true }).click()
  await page.getByRole('button', { name: 'To end' }).click()
  await expect(page.getByRole('status')).toContainText('Accepted')
})

test('rejects a string outside the language', async ({ page }) => {
  await page.getByRole('button', { name: 'abcabc', exact: true }).click()
  await page.getByRole('button', { name: 'To end' }).click()
  await expect(page.getByRole('status')).toContainText(/Rejected|No rule/)
})

test('steps, goes back and resets', async ({ page }) => {
  const status = page.getByRole('status')
  await page.getByRole('button', { name: 'Step' }).click()
  await page.getByRole('button', { name: 'Step' }).click()
  await expect(status).toContainText('Step 2')
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(status).toContainText('Step 1')
  await page.keyboard.press('r')
  await expect(status).toContainText('Step 0')
})

test('loads an edited machine', async ({ page }) => {
  const editor = page.getByRole('textbox', { name: 'Machine description' })
  await editor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('name: One\nsigma: 1\ninput: 1\nfinal: qf\nδ(q0, 1) = (qf, 1, R)')
  await page.getByRole('button', { name: 'Load machine' }).click()
  await page.getByRole('button', { name: 'To end' }).click()
  await expect(page.getByRole('status')).toContainText('Accepted')
})

test('shows parse errors', async ({ page }) => {
  const editor = page.getByRole('textbox', { name: 'Machine description' })
  await editor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('δ(q0, 1) = (q1, 1)')
  await page.getByRole('button', { name: 'Load machine' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('toggles the theme', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('the editor panel collapses and comes back on wide screens', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones show the editor below the simulator')
  await page.goto('./#/tm')
  const editor = page.getByRole('textbox', { name: 'Machine description' })
  await expect(editor).toBeVisible()
  await page.getByRole('button', { name: 'Hide the editor' }).click()
  await expect(editor).toBeHidden()
  await page.getByRole('button', { name: 'Editor', exact: true }).click()
  await expect(editor).toBeVisible()
})

test('links to the same problem on another page', async ({ page }) => {
  await page.goto('./#/tm?doc=tm-palindrome')
  const nav = page.getByRole('navigation', { name: 'Same problem elsewhere' })
  await nav.getByRole('link', { name: /Multihead/ }).click()
  await expect(page).toHaveURL(/#\/multihead\?doc=heads-palindrome/)
  await expect(page.getByText(/Accepts palindromes/).first()).toBeVisible()
})
