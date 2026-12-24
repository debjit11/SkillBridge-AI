import { test, expect } from '@playwright/test'
test('Feature help opens on the right, sends a question and closes with Escape', async ({
  page,
}) => {
  await page.route('**/api/health', async (route) => {
    const res = await route.fetch()
    await route.fulfill({ json: { ...(await res.json()), live: true } })
  })
  await page.route('**/api/help', async (route) => {
    expect(route.request().postDataJSON().question).toBe(
      'What features are here?',
    )
    await route.fulfill({
      json: {
        answer: 'Open Skills academy for Python, SQL and machine learning.',
      },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Help', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('What features are here?')
  await dialog.getByRole('button', { name: 'Send question' }).click()
  await expect(
    dialog.getByText(
      'Open Skills academy for Python, SQL and machine learning.',
    ),
  ).toBeVisible()
  await dialog.getByRole('textbox').press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Help', exact: true }).click()
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy()
})
