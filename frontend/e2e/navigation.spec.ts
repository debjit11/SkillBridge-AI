import { test, expect } from '@playwright/test'

test('unfinished assessment allows sidebar navigation', async ({ page, request }) => {
  const profile = await request.put('/api/profile', { data: {
    name: 'Navigation', education: 'College', goal: 'Data Scientist',
    language: 'en', course: 'ml', experience: 'beginner', target: 5,
  } })
  expect(profile.ok()).toBeTruthy()
  try {
    await page.goto('/diagnostic')
    await page.getByText('Explore features').click()
    for (const path of ['academy', 'practice', 'interview', 'english', 'dna',
      'revision', 'mistakes', 'analytics', 'history', 'settings', 'dashboard']) {
      await page.locator('nav a[href="/' + path + '"]').first().click()
      await expect(page).toHaveURL('/' + path)
      await expect(page.locator('main h1').first()).toBeVisible()
      await expect(page.getByText('Find your starting point')).toHaveCount(0)
    }
    await page.getByText('Resume assessment').click()
    await expect(page.getByText('Find your starting point')).toBeVisible()
  } finally {
    await request.delete('/api/profile')
  }
})
