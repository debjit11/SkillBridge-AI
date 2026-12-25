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
