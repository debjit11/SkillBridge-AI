import { test, expect } from '@playwright/test'

test('Tutor shows the source, preserves the question and updates the last attempt on failure', async ({
  page,
  request,
}) => {
  await request.post('/api/demo', { data: {} })
  await page.addInitScript(() =>
    sessionStorage.setItem('skillbridge-demo', '1'),
  )
  let used = 17
  await page.route('**/api/health', async (route) => {
    const res = await route.fetch()
    await route.fulfill({
      json: { ...(await res.json()), live: true, used, limit: 20 },
    })
  })
  await page.route('**/api/lessons/generate', async (route) => {
    used += 1
    if (used === 18) {
      await route.fulfill({
        json: {
          explanation: 'একটি লুপ একই কাজ বারবার করে।',
          example: 'for i in range(3): print(i)',
          next_step: 'সীমা বদলান।',
        },
      })
    } else {
      await route.fulfill({
        status: 502,
        json: { detail: 'Sarvam stopped before finishing the answer.' },
      })
    }
  })
  await page.route('**/api/lessons/review', async (route) => {
    expect(route.request().postDataJSON().answer).toBe('range(5)')
    used++
    await route.fulfill({
      json: {
        explanation: 'Five iterations',
        example: '0 1 2 3 4',
        next_step: 'Try six',
      },
    })
  })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/lesson/loops')
  const generate = page.getByRole('button', { name: 'ব্যাখ্যা চাই' })
  const input = page.getByPlaceholder('প্রশ্ন করুন')
  await input.fill('What is a loop?')
  await generate.click()
  await expect(page.getByText('Sarvam-এর উত্তর')).toBeVisible()
  await page.route('**/api/lessons/alternative',route=>route.fulfill({json:{text:'Alternative loop example'}}))
  await page.getByRole('button',{name:/Explain differently/}).click()
  await expect(page.getByText('Alternative loop example')).toBeVisible()
  await page.locator('.ai-practice textarea').fill('range(5)')
  await page
    .getByRole('button', { name: 'Send answer to Sarvam for feedback' })
    .click()
  await expect(page.getByText('Five iterations')).toBeVisible()
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy()
  await page.setViewportSize({ width: 1440, height: 960 })
  await expect(page.getByText('Sarvam · 19 / 20')).toBeVisible()
  await input.fill('What is Python? Show an example.')
  await generate.click()
  await expect(page.getByText('Sarvam · 20 / 20')).toBeVisible()
  await expect(page.getByText('Sarvam-এর উত্তর')).toHaveCount(0)
  await expect(page.getByText('What is Python? Show an example.')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText('before finishing')
  await expect(page.getByText(/স্থানীয় পাঠ সহায়িকা/)).toBeVisible()
  await expect(page.getByText(/for number in range/)).toBeVisible()
  await expect(generate).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/আজকের Sarvam সীমা শেষ/)).toBeVisible()
  await expect(page.getByText(/স্থানীয় পাঠ সহায়িকা/)).toBeVisible()
  expect(used).toBe(20)
})
