import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
await mkdir('qa',{recursive:true});
const errors=[];
for(const [name,width,height,locale] of [['desktop',1440,1000,'en'],['mobile',390,844,'pt']]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(`${process.env.TEST_BASE_URL||'http://localhost:3000'}/${locale}`,{waitUntil:'networkidle'});
 await page.screenshot({path:`qa/${name}-hero.png`});
 for(const id of ['services','work','process','about','contact']){await page.locator(`#${id}`).scrollIntoViewIfNeeded();await page.waitForTimeout(900);if(['services','work'].includes(id))await page.screenshot({path:`qa/${name}-${id}.png`});}
 await page.screenshot({path:`qa/${name}-contact.png`});
 await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(700);
 await page.screenshot({path:`qa/${name}-full.png`,fullPage:true});
 console.log(name,{title:await page.title(),width:await page.evaluate(()=>document.documentElement.scrollWidth),viewport:width});
 await page.close();
}
await browser.close();await writeFile('qa/console-errors.json',JSON.stringify(errors,null,2));console.log(errors);
