import { test, expect } from '@playwright/test'

// A silent MediaStream exercises the real browser MediaRecorder, decoder and WAV encoder.
// Only the provider boundary is simulated. No microphone or external network access.
for (const code of ['bn', 'hi']) {
  test(
    'Review a corrected ' +
      code +
      ' transcript using silent input and mocked voice',
    async ({ page, request }) => {
      const headers = { 'X-Demo': '1' }
      await request.post('/api/demo', { headers })
      await page.addInitScript(() => {
        Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
          value: async () => {
            const context = new AudioContext()
            const sink = context.createMediaStreamDestination()
            const silence = context.createConstantSource()
            silence.offset.value = 0
            silence.connect(sink)
            silence.start()
            await context.resume()
            return sink.stream
          },
        })
      })
      await page.route('**/api/health', async (route) => {
        const real = await route.fetch()
        await route.fulfill({ json: { ...(await real.json()), live: true } })
      })
      let clip: Buffer | undefined
      await page.route('**/api/speech/transcribe?*', async (route) => {
        const req = route.request()
        const content = req.postDataBuffer()!
        const start = content.indexOf('RIFF')
        clip = content.subarray(
          start,
          start + 8 + content.readUInt32LE(start + 4),
        )
        await route.fulfill({
          json: { transcript: code === 'bn' ? 'আমি জানি' : 'I know' },
        })
      })
      await page.route('**/api/speech/speak', async (route) => {
        await route.fulfill({ contentType: 'audio/wav', body: clip! })
      })
      await page.goto('/')
      await page.evaluate(() => sessionStorage.setItem('skillbridge-demo', '1'))
      await page.goto('/interview')
      await page.getByLabel('ইন্টারভিউয়ের ভাষা').selectOption(code)
      await page.getByRole('button', { name: 'ইন্টারভিউ শুরু করুন' }).click()
      if (code === 'hi') {
        await page.getByLabel('Translate English speech').check()
        await page.route('**/api/translate', (route) => {
          expect(route.request().postDataJSON()).toEqual({
            text: 'I know',
            language: 'hi',
          })
          return route.fulfill({ json: { text: 'मैं जानता हूँ' } })
        })
      }
      await page.getByRole('button', { name: 'রেকর্ড করুন' }).click()
      await expect(page.getByRole('button', { name: /1s ·/ })).toBeVisible()
      const upload = page.waitForRequest(
        '**/api/speech/transcribe?language=' + (code === 'hi' ? 'en' : code),
      )
      await page.getByRole('button', { name: /থামান/ }).click()
      await upload
      const answer = page.getByRole('textbox')
      await expect(answer).toHaveValue(code === 'bn' ? 'আমি জানি' : 'मैं जानता हूँ')
      expect(clip?.subarray(8, 12).toString()).toEqual('WAVE')
      expect(clip?.readUInt32LE(24)).toBe(16000)
      expect(clip?.readUInt16LE(22)).toBe(1)
      expect(clip!.length).toBeGreaterThan(1000)
      const speak = page.waitForRequest('**/api/speech/speak')
      await page.getByRole('button', { name: 'শুনুন' }).click()
      expect((await speak).postDataJSON().language).toBe(code)
      await expect(page.getByRole('button', { name: 'আবার শুনুন' })).toBeVisible()
      const corrected = code === 'bn' ? 'আমি জানি না' : 'मुझे पता नहीं'
      await answer.fill(corrected)
      await page.getByRole('button', { name: 'উত্তর জমা দিন' }).click()
      await expect(page.getByText(corrected, { exact: true })).toBeVisible()
    },
  )
}

test('Kannada dashboard and narration use the selected language', async ({
  page,
  request,
}) => {
  await request.post('/api/demo', { data: {} })
  await page.addInitScript(() =>
    sessionStorage.setItem('skillbridge-demo', '1'),
  )
  const health = await (await request.get('/api/health')).json()
  await page.route('**/api/health', (route) =>
    route.fulfill({ json: { ...health, live: true, used: 0, limit: 20 } }),
  )
  const text = 'ಒಂದು ಕೆಲಸವನ್ನು ಮತ್ತೆ ಮತ್ತೆ ಮಾಡಲು ಲೂಪ್ ಬಳಸಬಹುದು.'
  await page.route('**/api/translate', (route) => {
    expect(route.request().postDataJSON().language).toBe('kn')
    return route.fulfill({ json: { text } })
  })
  await page.goto('/dashboard')
  await page.getByLabel('Language', { exact: true }).selectOption('kn')
  await expect(page.getByText('ಒಟ್ಟು ಪ್ರಾವೀಣ್ಯ')).toBeVisible()
  await page.goto('/lesson/loops')
  await expect(page.getByText(text)).toBeVisible()
  await page.route('**/api/speech/speak', (route) =>
    route.fulfill({ status: 503, json: { detail: 'Playback unavailable' } }),
  )
  const speech = page.waitForRequest('**/api/speech/speak')
  await page.getByRole('button', { name: 'ಆಲಿಸಿ' }).first().click()
  expect((await speech).postDataJSON()).toEqual({ text, language: 'kn' })
  await expect(page.getByText('Playback unavailable')).toBeVisible()
})
