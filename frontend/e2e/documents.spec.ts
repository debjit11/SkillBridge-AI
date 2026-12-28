import { test, expect } from '@playwright/test'

test('document upload requires consent and uses extracted text in the lesson', async ({page, request}) => {
  await request.post('/api/demo', {data:{}})
  await page.addInitScript(()=>sessionStorage.setItem('skillbridge-demo','1'))
  const health=await (await request.get('/api/health')).json()
  await page.route('**/api/health',r=>r.fulfill({json:{...health,live:true}}))
  const text='Loops repeat a task.'
  await page.route('**/api/documents?*',r=>r.fulfill({json:{text}}))
  await page.route('**/api/documents/lesson',r=>{
    expect(r.request().postDataJSON().text).toBe(text)
    return r.fulfill({json:{summary:'Using loops',explanation:text,question:'Which repeats?',options:['Loop','Value','Name'],token:'synthetic',relevant:true}})
  })
  await page.route('**/api/documents/answer',r=>r.fulfill({json:{correct:true,feedback:'A loop repeats.',updated:true}}))
  await page.goto('/lesson/loops')
  await page.getByLabel('Cloud document').setInputFiles({name:'notes.pdf',mimeType:'application/pdf',buffer:Buffer.from('synthetic fixture')})
  const extract=page.getByRole('button',{name:'Extract document'})
  await expect(extract).toBeDisabled()
  await page.getByLabel('I agree to send this file').check()
  await extract.click()
  await page.getByRole('button',{name:'Generate summary, lesson and quiz'}).click()
  await page.getByRole('button',{name:'Loop',exact:true}).click()
  await expect(page.getByText(/Correct. A loop repeats. Skill DNA updated/)).toBeVisible()
})

test('revision offers a selectable study brief and local WAV playback', async ({ page, request }) => {
  await request.post('/api/demo', {data:{}})
  await page.addInitScript(()=>sessionStorage.setItem('skillbridge-demo','1'))
  await page.goto('/revision')
  await page.getByText('Study plan and revision audio').click()
  await expect(page.getByLabel('Study brief for Cowork')).toHaveValue(/Next concept:/)
  const upload=page.getByLabel('Listen to a Content Studio WAV export')
  await upload.setInputFiles({name:'invalid.wav',mimeType:'audio/wav',buffer:Buffer.from('invalid')})
  await expect(page.getByRole('alert')).toContainText('Choose a WAV')
  const wav=Buffer.alloc(3244)
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
  wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32)
  wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
  await upload.setInputFiles({name:'revision.wav',mimeType:'audio/wav',buffer:wav})
  await expect(page.locator('audio')).toHaveAttribute('src',/^blob:/)
  await expect.poll(() =>
    page.locator('audio').evaluate(element =>
      element instanceof HTMLAudioElement ? element.duration : Number.NaN,
    ),
  ).toBeCloseTo(0.1)
})
