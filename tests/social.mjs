import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {channel:'chrome'})
try{for(const width of [375,1280]){
const page=await browser.newPage({viewport:{width,height:820}})
await page.goto(process.env.AURORA_URL||'http://localhost:4181/Lamma/')
await page.getByRole('button',{name:'Poll',exact:true}).click()
await page.getByLabel('Poll question').fill('Walk or sketch?')
await page.getByLabel('Choice 1').fill('Walk');await page.getByLabel('Choice 2').fill('walk')
await page.getByRole('button',{name:'Publish poll'}).click();await page.getByRole('alert').waitFor()
await page.getByLabel('Choice 2').fill('Sketch');await page.getByRole('button',{name:'Publish poll'}).click()
await page.getByText(/0 votes/).waitFor();await page.getByRole('button',{name:'Sketch',exact:true}).focus();await page.keyboard.press('Enter');await page.reload();await page.getByText(/100% · Your vote/).waitFor()
await page.getByRole('button',{name:'Photo',exact:true}).click()
const upload=page.getByLabel('Choose photo')
await upload.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('not a picture')});await page.getByRole('alert').waitFor()
await upload.setInputFiles('assets/images/logo.png');await page.getByAltText('Selected attachment preview').waitFor();await page.getByRole('button',{name:'Remove photo'}).click();assert.equal(await page.getByAltText('Selected attachment preview').count(),0)
await upload.setInputFiles('assets/images/logo.png');await page.getByAltText('Selected attachment preview').waitFor();await page.getByLabel('Photo description').fill('A sample logo');await page.getByLabel('Caption').fill('Local photo test');await page.getByRole('button',{name:'Publish photo'}).click();await page.reload();assert.ok(await page.getByAltText('A sample logo',{exact:true}).evaluate(i=>i.complete&&i.naturalWidth>0))
await page.getByRole('button',{name:'Enlarge photo'}).click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');assert.equal(await page.getByRole('dialog').count(),0)
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.close();console.log('Photo and poll passed at',width)
}}finally{await browser.close()}
