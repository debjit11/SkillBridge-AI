import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

async function snap(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: '../runtime/' + name + '.png' })
  expect(
    await page.evaluate(() => document.body.scrollWidth <= window.innerWidth),
  ).toBeTruthy()
}

test('Welcome, translated onboarding and responsive local demo', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByText('Start learning')).toBeVisible()
  await snap(page, 'landing')
  await page.setViewportSize({ width: 390, height: 844 })
  await snap(page, 'mobile')
  await page.getByLabel('Language', { exact: true }).selectOption('hi')
  await expect(page.getByText('सीखना शुरू करें')).toBeVisible()
  await page.getByText('डेमो देखें').click()
  await expect(page.getByText(/স্বাগতম/)).toBeVisible()
  await snap(page, 'demo-mobile')
  await page.locator('main a[href="/report"]').click()
  await expect(page.locator('.learning-report header')).toContainText('DEMO')
  await expect(page.locator('.learning-report li')).toHaveCount(7)
  await snap(page, 'report-mobile')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.locator('aside a[href="/dashboard"]').click()
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.getByRole('link', { name: 'AI Skill DNA', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'AI Skill DNA' }),
  ).toBeVisible()
  await page.getByText(/ডেমো থেকে বের/).click()
  await expect(page.getByText('सीखना शुरू करें')).toBeVisible()
})

test('Profile, assessment, Python, SQL, interview gap recovery, revision and reset', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await page.getByText('Start learning').click()
  await page.getByLabel('Your name').fill('Asha')
  await page.getByText('Start diagnostic').click()
  for (const v of ['str', '2', 'True']) {
    await page
      .locator('.option span')
      .filter({ hasText: new RegExp('^' + v + '$') })
      .click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
  }
  await expect(page.getByText('Your roadmap is ready')).toBeVisible()
  await page.getByRole('link', { name: 'Continue', exact: true }).click()
  await expect(page.getByText('Welcome, Asha')).toBeVisible()
  await snap(page, 'dashboard')
  await page.goto('/lesson/variables')
  await page.getByLabel('Difficulty').selectOption('1')
  await page.getByLabel('Your answer').fill('8')
  await page.getByRole('button', { name: 'Check answer' }).first().click()
  await expect(page.getByText(/Correct!/)).toBeVisible()
  await page.goto('/practice')
  await page.getByLabel('Choose a challenge').selectOption('select')
  await page
    .getByLabel('Code', { exact: true })
    .fill('SELECT name FROM students')
  await page.getByRole('button', { name: 'Check answer' }).first().click()
  await expect(page.getByRole('cell', { name: 'Asha' })).toBeVisible()
  await snap(page, 'sql')
  await page.getByRole('link', { name: 'Interview mastery' }).click()
  await page.getByLabel('Questions').selectOption('1')
  await page.getByLabel('Interview language').selectOption('bn')
  await page.getByRole('button', { name: 'Start interview' }).click()
  await page.getByLabel('Your answer').fill('I am not sure')
  await page.getByText('Submit answer').click()
  await expect(page.getByText('Interview results')).toBeVisible()
  await page
    .getByRole('main')
    .getByRole('link', { name: 'AI Skill DNA' })
    .click()
  await expect(page.locator('.node[aria-pressed=true]')).toHaveClass(/weak/)
  await snap(page, 'dna')
  await page.getByLabel('Language', { exact: true }).selectOption('bn')
  await page.getByText('বিষয়টি শিখুন').click()
  await page.getByRole('button', { name: 'Try a different question' }).click()
  const recovery = page.locator('.recovery')
  await recovery.getByText('Overfitting', { exact: true }).click()
  await recovery.getByRole('button', { name: 'উত্তর যাচাই' }).click()
  await expect(page.locator('.toast')).toContainText(/সঠিক!.*Skill DNA/)
  await page.getByLabel('Language', { exact: true }).selectOption('en')
  await page.getByRole('link', { name: 'Revision center' }).click()
  await expect(page.getByText('Personal flashcards')).toBeVisible()
  await page.getByText('Recall an example. Flip to check.').first().click()
  await expect(page.locator('pre').first()).toBeVisible()
  await page.getByRole('link', { name: 'Mistake notebook' }).click()
  await expect(page.getByText(/Improved/)).toBeVisible()
  await page.getByRole('link', { name: 'Spoken English' }).click()
  await page.getByLabel('Your answer').fill('I is a student')
  await page.getByText('Send reply').click()
  await expect(page.getByText('Conversation history')).toBeVisible()
  await page.getByRole('link', { name: 'Analytics' }).click()
  await expect(page.getByText('Mastery over time (%)')).toBeVisible()
  await page.getByLabel('Switch theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await snap(page, 'analytics')
  await page.reload()
  await expect(page.getByText('Interview scores')).toBeVisible()
  await page.locator('aside a[href="/report"]').click()
  const report = page.locator('.learning-report')
  await expect(report).toContainText('Latest completed score')
  await expect(report).not.toContainText('DEMO')
  await page.evaluate(() => {
    window.print = () => {
      document.title = 'Print requested'
    }
  })
  await report.getByRole('button', { name: 'Print / Save as PDF' }).click()
  await expect(page).toHaveTitle('Print requested')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('aside')).toBeHidden()
  await expect(report.locator('li')).toHaveCount(7)
  const pdf = await page.pdf({
    format: 'A4',
    path: '../runtime/report-test.pdf',
  })
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
  await page.emulateMedia({ media: 'screen' })
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByText('Delete profile and history').click()
  await page.getByText('Permanently delete').click()
  await expect(page.getByText('Start learning')).toBeVisible()
  expect(errors).toEqual([])
})
