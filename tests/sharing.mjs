import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {channel:'chrome'}),url=process.env.AURORA_URL||'http://localhost:4175/Lamma/'
try{for(const width of [375,820,1280]){
 const p=await b.newPage({viewport:{width,height:860}})
 await p.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancelled','AbortError')}});Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined})})
 await p.goto(url);const first=p.locator('article').first()
 await first.getByRole('button',{name:'Share',exact:true}).click()
 assert.equal(await p.getByLabel('Copy value').count(),0)
 await p.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined}))
 await first.getByRole('button',{name:'Share',exact:true}).click()
 const link=await p.getByLabel('Copy value').inputValue()
 assert.equal(link,url+'#entry-folded-hills')
 await p.goto(link);await p.waitForFunction(()=>document.activeElement.id==='entry-folded-hills')
 const draft=p.getByLabel('Share a field note');await draft.fill('Draft kept');await p.reload();assert.equal(await draft.inputValue(),'Draft kept')
 await p.getByRole('button',{name:'Publish',exact:true}).click()
 const own=p.locator('article').filter({hasText:'Draft kept'});await p.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined}));await own.getByRole('button',{name:'Share',exact:true}).click();assert.equal(await own.getByLabel('Copy value').inputValue(),'Draft kept')
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s}}}));await own.getByRole('button',{name:'Share',exact:true}).click();assert.equal(await p.evaluate(()=>window.copied),'Draft kept')
 await p.getByRole('button',{name:/^Outdoors/}).click();assert.equal(await p.locator('article').count(),1)
 await p.getByRole('button',{name:/^All topics/}).click();await p.getByLabel('Order entries').selectOption('Most liked');assert.equal(await first.getAttribute('id'),'entry-folded-hills')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.close();console.log('Share, permalinks, draft, topic counts, ordering and layout passed:',width)
}}finally{await b.close()}
